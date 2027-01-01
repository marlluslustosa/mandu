import { digamma, logGamma, normalCdf } from '../core/distributions.ts'
import { inverse } from '../core/linalg.ts'
import { ModelError } from '../core/model.ts'
import { dot, leastSquares } from './fit.ts'
import { applied, climb, even, line, mean, plain, spread, type Slope } from './likelihood.ts'

interface Found { b: Float64Array; V: Float64Array; value: number }
const logistic = (z: number) => 1 / (1 + Math.exp(-z))
const softplus = (z: number) => (z > 30 ? z : Math.log1p(Math.exp(z)))
const unsettled = () => new ModelError('unsettled', '')

// ------------------------------------------------------------------ contagem com zeros em excesso
/** Parte das pessoas nunca teria nenhum; as outras seguem a contagem. A ordem é: contagem, sempre zero e, na binomial negativa, ln θ. */
export function zeros(X: Float64Array[], G: Float64Array[], y: Float64Array, family: 'poisson' | 'negbin', from: Float64Array): Found {
  const [a, c] = [even(X), even(G)]
  const [p, q] = [X.length, G.length]
  const nb = family === 'negbin'
  const size = p + q + (nb ? 1 : 0)
  const f = (b: Float64Array): Slope => {
    const [eta, gate] = [line(a.Z, b.subarray(0, p)), line(c.Z, b.subarray(p, p + q))]
    const theta = nb ? Math.exp(b[p + q]) : Infinity
    const [lg, dg] = nb ? [logGamma(theta), digamma(theta)] : [0, 0]
    const [u, v] = [new Float64Array(y.length), new Float64Array(y.length)]
    let [value, t] = [0, 0]
    for (let r = 0; r < y.length; r++) {
      const mu = Math.exp(eta[r])
      const w = logistic(gate[r])
      // log da chance de zero na contagem e as derivadas dela em η e em ln θ.
      const [none, dn, dt] = nb ? [theta * Math.log(theta / (theta + mu)), (-theta * mu) / (theta + mu), theta * (Math.log(theta / (theta + mu)) + 1 - theta / (theta + mu))] : [-mu, -mu, 0]
      if (!y[r]) {
        const z = (1 - w) * Math.exp(none)
        const all = w + z
        value += Math.log(all)
        u[r] = (z * dn) / all
        v[r] = (w * (1 - w) * (1 - Math.exp(none))) / all
        t += (z * dt) / all
      } else {
        value -= softplus(gate[r])
        v[r] = -w
        if (nb) {
          value += logGamma(theta + y[r]) - lg - logGamma(y[r] + 1) + none + y[r] * (eta[r] - Math.log(theta + mu))
          u[r] = (theta * (y[r] - mu)) / (theta + mu)
          t += theta * (digamma(theta + y[r]) - dg - y[r] / (theta + mu)) + dt
        } else { value += y[r] * eta[r] - mu - logGamma(y[r] + 1); u[r] = y[r] - mu }
      }
    }
    const g = new Float64Array(size)
    a.Z.forEach((z, i) => { g[i] = dot(z, u) })
    c.Z.forEach((z, i) => { g[p + i] = dot(z, v) })
    if (nb) g[p + q] = t
    return { value, g }
  }
  // O ponto de partida vem da contagem comum, já nas colunas padronizadas.
  const back = inverse(a.A, p)
  if (!back) throw new ModelError('singular', '')
  const begin = applied(back, from)
  const share = Math.max(0.05, mean(y.map((v) => (v ? 0 : 1))) / 2)
  let best: Found | null = null
  for (const s of [share, 0.1, 0.5]) for (const t of nb ? [0.5, 0] : [0]) {
    try {
      const b = new Float64Array(size)
      b.set(begin); b[0] -= Math.log(1 - s); b[p] = Math.log(s / (1 - s))
      if (nb) b[p + q] = t
      const r = climb(b, f)
      if (!best || r.value > best.value + 1e-7) best = r
    } catch { /* outro ponto de partida */ }
  }
  if (!best) throw unsettled()
  const T = new Float64Array(size * size)
  for (let i = 0; i < p; i++) for (let j = 0; j < p; j++) T[i * size + j] = a.A[i * p + j]
  for (let i = 0; i < q; i++) for (let j = 0; j < q; j++) T[(p + i) * size + p + j] = c.A[i * q + j]
  if (nb) T[size * size - 1] = 1
  return { b: applied(T, best.b), V: spread(T, best.V, size), value: best.value }
}
/** Quantos zeros cada modelo espera. */
export function expectedZeros(eta: Float64Array, theta?: number, gate?: Float64Array): number {
  return eta.reduce((s, v, r) => { const mu = Math.exp(v); const none = theta ? Math.pow(theta / (theta + mu), theta) : Math.exp(-mu); const w = gate ? logistic(gate[r]) : 0; return s + w + (1 - w) * none }, 0)
}

// ------------------------------------------------------------------ logística condicional
/** Compara só dentro de cada conjunto: a chance de ter sido este, e não outro do mesmo conjunto. Conta exata. */
export function conditional(X: Float64Array[], y: Float64Array, sets: number[][]): Found {
  const q = X.length
  const scale = X.map((x) => { let [s, n] = [0, 0]; for (const g of sets) { const m = g.reduce((a, r) => a + x[r], 0) / g.length; for (const r of g) { s += (x[r] - m) ** 2; n++ } } return Math.sqrt(s / n) })
  const Z = X.map((x, i) => x.map((v) => v / scale[i]))
  const f = (b: Float64Array): Slope => {
    const eta = line(Z, b)
    const g = new Float64Array(q)
    let value = 0
    for (const set of sets) {
      const m = set.reduce((s, r) => s + y[r], 0)
      const top = set.reduce((s, r) => Math.max(s, eta[r]), -Infinity)
      // S[k]: soma, sobre todas as escolhas de k casos, do produto dos pesos; D[k]: a derivada dela.
      const S = new Float64Array(m + 1)
      const D = Array.from({ length: m + 1 }, () => new Float64Array(q))
      S[0] = 1
      let lift = 0
      set.forEach((r, i) => {
        const e = Math.exp(eta[r] - top)
        for (let k = Math.min(m, i + 1); k >= 1; k--) {
          for (let j = 0; j < q; j++) D[k][j] += e * (D[k - 1][j] + S[k - 1] * Z[j][r])
          S[k] += e * S[k - 1]
        }
        const big = S.reduce((a, v) => Math.max(a, v), 0)
        if (big > 1e100) { for (let k = 0; k <= m; k++) { S[k] /= big; D[k].forEach((_, j) => { D[k][j] /= big }) } lift += Math.log(big) }
      })
      value -= Math.log(S[m]) + lift + m * top
      for (let j = 0; j < q; j++) g[j] -= D[m][j] / S[m]
      for (const r of set) if (y[r]) { value += eta[r]; for (let j = 0; j < q; j++) g[j] += Z[j][r] }
    }
    return { value, g }
  }
  let r
  try { r = climb(new Float64Array(q), f) } catch { throw new ModelError('separation', '') }
  return { b: r.b.map((v, i) => v / scale[i]), V: r.V.map((v, k) => v / (scale[Math.floor(k / q)] * scale[k % q])), value: r.value }
}
export const nothing = (y: Float64Array, sets: number[][]) => -sets.reduce((s, g) => { const [n, m] = [g.length, g.reduce((a, r) => a + y[r], 0)]; return s + logGamma(n + 1) - logGamma(m + 1) - logGamma(n - m + 1) }, 0)

// ------------------------------------------------------------------ parte de um todo, entre 0 e 1
/** Logit para proporções, com erros robustos: aceita 0 e 1 no meio dos dados. */
export function share(X: Float64Array[], y: Float64Array): Found {
  const { Z, A, q } = even(X)
  const n = y.length
  const r = climb(new Float64Array(q), (b) => {
    const eta = line(Z, b)
    const e = eta.map((v, i) => y[i] - logistic(v))
    return { value: eta.reduce((s, v, i) => s + y[i] * v - softplus(v), 0), g: Float64Array.from(Z, (z) => dot(z, e)) }
  })
  const eta = line(Z, r.b)
  const e = eta.map((v, i) => y[i] - logistic(v))
  const M = new Float64Array(q * q)
  for (let i = 0; i < q; i++) for (let j = 0; j < q; j++) { let s = 0; for (let k = 0; k < n; k++) s += Z[i][k] * Z[j][k] * e[k] * e[k]; M[i * q + j] = (s * n) / (n - 1) }
  return { b: applied(A, r.b), V: spread(A, spread(r.V, M, q), q), value: r.value }
}

// ------------------------------------------------------------------ valores positivos, com efeito em porcentagem
/** Gama com ligação logarítmica: custos, tempos e salários. */
export function positive(X: Float64Array[], y: Float64Array) {
  const n = y.length
  let eta = new Float64Array(n).fill(Math.log(mean(y)))
  let m: NonNullable<ReturnType<typeof leastSquares>> | null = null
  let last = Infinity
  for (let k = 0; k < 200; k++) {
    m = leastSquares(X, eta.map((v, r) => v + y[r] / Math.exp(v) - 1))
    if (!m) throw new ModelError('singular', '')
    eta = line(X, m.b)
    const deviance = eta.reduce((s, v, r) => s + 2 * (y[r] / Math.exp(v) - 1 - Math.log(y[r]) + v), 0)
    if (!Number.isFinite(deviance)) throw unsettled()
    if (Math.abs(last - deviance) < 1e-13 * (1 + deviance)) break
    last = deviance
  }
  const spare = eta.reduce((s, v, r) => s + (y[r] / Math.exp(v) - 1) ** 2, 0) / (n - X.length)
  const base = Math.log(mean(y))
  return { b: m!.b, V: m!.XX.map((v) => v * spare), dispersion: spare, explained: 1 - last / (2 * y.reduce((s, v) => s + base - Math.log(v), 0)) }
}

// ------------------------------------------------------------------ pessoas em grupos, com resposta sim ou não ou contagem
/** Nós e pesos de Gauss-Hermite. */
function hermite(n: number): { x: number[]; w: number[] } {
  const [x, w]: [number[], number[]] = [[], []]
  for (let i = 0; i < n; i++) {
    let z = i === 0 ? Math.sqrt(2 * n + 1) - 1.85575 * (2 * n + 1) ** (-1 / 6) : i === 1 ? x[0] - (1.14 * n ** 0.426) / x[0] : i === 2 ? 1.86 * x[1] - 0.86 * x[0] : i === 3 ? 1.91 * x[2] - 0.91 * x[1] : 2 * x[i - 1] - x[i - 2]
    let d = 0
    for (let k = 0; k < 100; k++) {
      let [a, b] = [Math.PI ** -0.25, 0]
      for (let j = 0; j < n; j++) [a, b] = [z * Math.sqrt(2 / (j + 1)) * a - Math.sqrt(j / (j + 1)) * b, a]
      d = Math.sqrt(2 * n) * b
      const step = a / d
      z -= step
      if (Math.abs(step) < 1e-15) break
    }
    x.push(z); w.push(2 / (d * d))
  }
  return { x, w }
}
const nodes = hermite(15)
/** Ponto de partida próprio de cada grupo, integrado por quadratura adaptativa. Último parâmetro: ln σ. */
export function mixed(X: Float64Array[], y: Float64Array, sets: number[][], family: 'logit' | 'poisson', start: Float64Array): Found {
  const { Z, A, q } = even(X)
  const back = inverse(A, q)
  if (!back) throw new ModelError('singular', '')
  const yes = family === 'logit'
  const fixed = yes ? 0 : -y.reduce((s, v) => s + logGamma(v + 1), 0)
  const f = (b: Float64Array): Slope => {
    const eta = line(Z, b.subarray(0, q))
    const sd = Math.exp(b[q])
    const push = new Float64Array(y.length)
    const g = new Float64Array(q + 1)
    let value = fixed
    for (const set of sets) {
      // u é a diferença do grupo em desvios-padrão.
      const look = (u: number) => { let [l, d, h] = [-u * u / 2, -u, 1]; for (const r of set) { const z = eta[r] + sd * u; const m = yes ? logistic(z) : Math.exp(z); l += y[r] * z - (yes ? softplus(z) : m); d += sd * (y[r] - m); h += sd * sd * (yes ? m * (1 - m) : m) } return { l, d, h } }
      let u = 0
      let at = look(u)
      for (let k = 0; k < 60 && Math.abs(at.d) > 1e-11; k++) { let step = at.d / at.h; let next = look(u + step); while (!(next.l >= at.l - 1e-12) && Math.abs(step) > 1e-12) { step /= 2; next = look(u + step) } u += step; at = next }
      const wide = Math.SQRT2 / Math.sqrt(at.h)
      const points = nodes.x.map((x) => u + wide * x)
      const logs = points.map((p, k) => look(p).l + nodes.x[k] ** 2 + Math.log(nodes.w[k]))
      const top = logs.reduce((a, v) => Math.max(a, v), -Infinity)
      const sum = logs.reduce((s, v) => s + Math.exp(v - top), 0)
      value += top + Math.log(sum) + Math.log(wide) - 0.5 * Math.log(2 * Math.PI)
      points.forEach((p, k) => {
        const w = Math.exp(logs[k] - top) / sum
        for (const r of set) { const z = eta[r] + sd * p; const e = (y[r] - (yes ? logistic(z) : Math.exp(z))) * w; push[r] += e; g[q] += e * sd * p }
      })
    }
    Z.forEach((z, i) => { g[i] = dot(z, push) })
    return { value, g }
  }
  let best: Found | null = null
  for (const s of [-0.5, 0.5, -2]) { try { best = climb(Float64Array.from([...applied(back, start), s]), f); break } catch { /* outro ponto de partida */ } }
  if (!best) throw new ModelError('noGroups', '')
  const T = new Float64Array((q + 1) ** 2)
  for (let i = 0; i < q; i++) for (let j = 0; j < q; j++) T[i * (q + 1) + j] = A[i * q + j]
  T[(q + 1) ** 2 - 1] = 1
  return { b: applied(T, best.b), V: spread(T, best.V, q + 1), value: best.value }
}

// ------------------------------------------------------------------ painel em que o passado pesa
/** Arellano-Bond: diferenças no tempo, com os valores mais antigos do resultado como instrumentos. Dois passos, com a correção de Windmeijer. */
export function dynamic(y: Float64Array, X: Float64Array[], g: Int32Array, time: number[]) {
  const moments = [...new Set(time)].sort((a, b) => a - b)
  const at = new Map<number, Map<number, number>>()
  time.forEach((t, r) => { if (!at.has(g[r])) at.set(g[r], new Map()); at.get(g[r])!.set(moments.indexOf(t), r) })
  const q = X.length + 1
  interface Piece { dy: number[]; W: number[][]; when: number[]; old: Map<number, number>; own: Map<number, number> }
  const pieces: Piece[] = []
  for (const own of at.values()) {
    const p: Piece = { dy: [], W: [], when: [], old: new Map(), own }
    for (let t = 2; t < moments.length; t++) {
      const [a, b, c] = [own.get(t), own.get(t - 1), own.get(t - 2)]
      if (a === undefined || b === undefined || c === undefined) continue
      p.dy.push(y[a] - y[b]); p.W.push([y[b] - y[c], ...X.map((x) => x[a] - x[b])]); p.when.push(t)
    }
    if (p.dy.length) pieces.push(p)
  }
  const N = pieces.length
  const rows = pieces.reduce((s, p) => s + p.dy.length, 0)
  if (N < 5 || rows < 3 * q) throw new ModelError('tooFewRows', '')
  // Instrumentos demais enfraquecem o teste: a distância para trás para quando passariam do número de unidades.
  const columns = (most: number) => { const c = new Map<string, number>(); for (const p of pieces) for (const t of p.when) for (let l = 2; l <= Math.min(most, t); l++) if (p.own.has(t - l)) { const k = `${t}|${l}`; if (!c.has(k)) c.set(k, c.size) } return c }
  let most = moments.length
  while (most > 2 && columns(most).size + X.length > N) most--
  const all = columns(most)
  // Uma coluna de instrumentos que repete as outras é retirada no cálculo.
  const m = all.size + X.length
  const Zs = pieces.map((p) => p.when.map((t, i) => { const z = new Float64Array(m); for (let l = 2; l <= Math.min(most, t); l++) { const r = p.own.get(t - l); if (r !== undefined) z[all.get(`${t}|${l}`)!] = y[r] } X.forEach((_, j) => { z[all.size + j] = p.W[i][j + 1] }); return z }))
  const scale = new Float64Array(m)
  for (const Z of Zs) for (const z of Z) z.forEach((v, k) => { scale[k] += v * v })
  for (const Z of Zs) for (const z of Z) z.forEach((v, k) => { z[k] = scale[k] ? v / Math.sqrt(scale[k] / rows) : 0 })
  const ZW = Array.from({ length: q }, () => new Float64Array(m))
  const Zy = new Float64Array(m)
  pieces.forEach((p, i) => p.dy.forEach((d, r) => { const z = Zs[i][r]; for (let k = 0; k < m; k++) { if (!z[k]) continue; Zy[k] += z[k] * d; for (let j = 0; j < q; j++) ZW[j][k] += z[k] * p.W[r][j] } }))
  const times = (M: Float64Array, v: Float64Array) => { const out = new Float64Array(m); for (let i = 0; i < m; i++) { let s = 0; for (let k = 0; k < m; k++) s += M[i * m + k] * v[k]; out[i] = s } return out }
  const outer = (own: (i: number) => Float64Array) => { const S = new Float64Array(m * m); pieces.forEach((_, i) => { const u = own(i); for (let a = 0; a < m; a++) if (u[a]) for (let b = 0; b < m; b++) S[a * m + b] += u[a] * u[b] }); return S }
  const moment = (e: number[][]) => (i: number) => { const u = new Float64Array(m); e[i].forEach((v, r) => { const z = Zs[i][r]; for (let k = 0; k < m; k++) u[k] += z[k] * v }); return u }
  const solveWith = (A: Float64Array) => {
    const AW = ZW.map((w) => times(A, w))
    const V = inverse(Float64Array.from({ length: q * q }, (_, k) => dot(ZW[Math.floor(k / q)], AW[k % q])), q)
    if (!V) throw new ModelError('singular', '')
    const c = AW.map((w) => dot(w, Zy))
    const b = Float64Array.from(c, (_, i) => c.reduce((s, v, j) => s + V[i * q + j] * v, 0))
    const e = pieces.map((p) => p.dy.map((d, r) => d - p.W[r].reduce((s, v, j) => s + v * b[j], 0)))
    return { A, AW, V, b, e }
  }
  const H = new Float64Array(m * m)
  pieces.forEach((p, i) => p.when.forEach((t, r) => p.when.forEach((u, s) => {
    const h = t === u ? 2 : Math.abs(t - u) === 1 ? -1 : 0
    if (h) for (let a = 0; a < m; a++) { const z = Zs[i][r][a]; if (z) for (let b = 0; b < m; b++) H[a * m + b] += h * z * Zs[i][s][b] }
  })))
  const A1 = pseudo(H, m)
  const one = solveWith(A1.inv)
  const S1 = outer(moment(one.e))
  const V1 = spread(one.V, Float64Array.from({ length: q * q }, (_, k) => dot(one.AW[Math.floor(k / q)], times(S1, one.AW[k % q]))), q)
  const A2 = pseudo(S1, m)
  const two = solveWith(A2.inv)
  const Ze = new Float64Array(m)
  const sumE = moment(two.e)
  pieces.forEach((_, i) => sumE(i).forEach((v, k) => { Ze[k] += v }))
  const Ae = times(two.A, Ze)
  // Windmeijer: o segundo passo usa pesos estimados, e sem a correção os erros-padrão saem pequenos demais.
  const D = new Float64Array(q * q)
  for (let j = 0; j < q; j++) {
    const F = new Float64Array(m)
    pieces.forEach((p, i) => {
      const [zx, ze] = [new Float64Array(m), new Float64Array(m)]
      p.dy.forEach((_, r) => { const z = Zs[i][r]; for (let k = 0; k < m; k++) { zx[k] += z[k] * p.W[r][j]; ze[k] += z[k] * one.e[i][r] } })
      const [a, b] = [dot(ze, Ae), dot(zx, Ae)]
      for (let k = 0; k < m; k++) F[k] += zx[k] * a + ze[k] * b
    })
    const c = two.AW.map((w) => dot(w, F))
    for (let i = 0; i < q; i++) D[i * q + j] = c.reduce((s, v, k) => s + two.V[i * q + k] * v, 0)
  }
  const DV1 = spread(D, V1, q)
  const V = Float64Array.from({ length: q * q }, (_, k) => { const [i, j] = [Math.floor(k / q), k % q]; let s = two.V[k] + DV1[k]; for (let l = 0; l < q; l++) s += D[i * q + l] * two.V[l * q + j] + two.V[i * q + l] * D[j * q + l]; return s })
  /** As sobras de um momento ainda se ligam às de `l` momentos antes? */
  const serial = (l: number): number | null => {
    let [top, own] = [0, 0]
    const wX = new Float64Array(q)
    const mix = new Float64Array(m)
    pieces.forEach((p, i) => {
      const w = p.when.map((t) => { const k = p.when.indexOf(t - l); return k < 0 ? 0 : two.e[i][k] })
      const we = w.reduce((s, v, r) => s + v * two.e[i][r], 0)
      top += we; own += we * we
      w.forEach((v, r) => { for (let j = 0; j < q; j++) wX[j] += v * p.W[r][j] })
      const u = sumE(i)
      for (let k = 0; k < m; k++) mix[k] += u[k] * we
    })
    const c = two.AW.map((w) => dot(w, mix))
    let d = own
    for (let i = 0; i < q; i++) for (let j = 0; j < q; j++) d += -2 * wX[i] * two.V[i * q + j] * c[j] + wX[i] * V[i * q + j] * wX[j]
    return d > 0 ? top / Math.sqrt(d) : null
  }
  return { b: two.b, V, first: { b: one.b, V: V1 }, rows, units: N, instruments: A1.rank, extra: A2.rank - q, hansen: dot(Ze, Ae), ar1: serial(1), ar2: serial(2), lags: most }
}
/** Inversa de Moore-Penrose de uma matriz simétrica, por rotações de Jacobi. */
function pseudo(M: Float64Array, n: number): { inv: Float64Array; rank: number } {
  const A = Float64Array.from(M)
  const U = new Float64Array(n * n)
  for (let i = 0; i < n; i++) U[i * (n + 1)] = 1
  for (let sweep = 0; sweep < 60; sweep++) {
    let [off, size] = [0, 0]
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const v = A[i * n + j] ** 2; size += v; if (i !== j) off += v }
    if (off <= 1e-26 * size) break
    for (let p = 0; p < n; p++) for (let r = p + 1; r < n; r++) {
      const x = A[p * n + r]
      if (Math.abs(x) < 1e-300) continue
      const t = (() => { const h = (A[r * (n + 1)] - A[p * (n + 1)]) / (2 * x); return (h < 0 ? -1 : 1) / (Math.abs(h) + Math.sqrt(h * h + 1)) })()
      const c = 1 / Math.sqrt(t * t + 1)
      const s = t * c
      for (let k = 0; k < n; k++) { const [a, b] = [A[k * n + p], A[k * n + r]]; A[k * n + p] = c * a - s * b; A[k * n + r] = s * a + c * b }
      for (let k = 0; k < n; k++) { const [a, b] = [A[p * n + k], A[r * n + k]]; A[p * n + k] = c * a - s * b; A[r * n + k] = s * a + c * b }
      for (let k = 0; k < n; k++) { const [a, b] = [U[k * n + p], U[k * n + r]]; U[k * n + p] = c * a - s * b; U[k * n + r] = s * a + c * b }
    }
  }
  const top = Array.from({ length: n }, (_, i) => A[i * (n + 1)]).reduce((a, v) => Math.max(a, v), 0)
  const inv = new Float64Array(n * n)
  let rank = 0
  for (let k = 0; k < n; k++) {
    const v = A[k * (n + 1)]
    if (!(v > 1e-10 * top)) continue
    rank++
    for (let i = 0; i < n; i++) { const a = U[i * n + k] / v; if (a) for (let j = 0; j < n; j++) inv[i * n + j] += a * U[j * n + k] }
  }
  return { inv, rank }
}

// ------------------------------------------------------------------ regressão descontínua
interface Side { x: number[]; D: number[][]; /** Valores repetidos de x: quantos há e a posição de cada um. */ same: number[]; order: number[]; distinct: number[] }
const side = (x: number[], D: number[][]): Side => {
  const same: number[] = []
  const order: number[] = []
  for (let i = 0; i < x.length;) { let j = i; while (j < x.length && x[j] === x[i]) j++; for (let k = i; k < j; k++) { same.push(j - i); order.push(k - i + 1) } i = j }
  return { x, D, same, order, distinct: [...new Set(x)] }
}
const weight = (x: number, c: number, h: number) => { const u = Math.abs((x - c) / h); return u <= 1 ? (1 - u) / h : 0 }
const gram = (R: number[][], w: number[]) => {
  const k = R[0].length
  // Potências de x têm tamanhos muito diferentes: cada coluna entra na mesma escala.
  const size = R[0].map((_, i) => Math.sqrt(R.reduce((s, r, l) => s + w[l] * r[i] * r[i], 0)))
  const inv = inverse(Float64Array.from({ length: k * k }, (_, m) => { const [i, j] = [Math.floor(m / k), m % k]; return R.reduce((s, r, l) => s + w[l] * r[i] * r[j], 0) / (size[i] * size[j]) }), k)
  if (!inv) throw new ModelError('singular', '')
  return inv.map((v, m) => v / (size[Math.floor(m / k)] * size[m % k]))
}
const powers = (x: number, o: number) => Array.from({ length: o + 1 }, (_, j) => x ** j)
/** Desvio de cada caso para os três vizinhos mais próximos do mesmo lado. */
function neighbors(x: number[], D: number[][], same: number[], order: number[]): number[][] {
  const n = x.length
  const near = 2.220446049250313e-16 ** 0.5
  return x.map((_, i) => {
    let [right, left] = [same[i] - order[i], order[i] - 1]
    while (left + right < Math.min(3, n - 1)) {
      if (i - left - 1 < 0) right += same[i + right + 1]
      else if (i + right + 1 >= n) left += same[i - left - 1]
      else {
        const [a, b] = [x[i] - x[i - left - 1], x[i + right + 1] - x[i]]
        const tol = Math.max(a, b) * near
        if (a - b > tol) right += same[i + right + 1]
        else if (b - a > tol) left += same[i - left - 1]
        else { const [r, l] = [same[i + right + 1], same[i - left - 1]]; right += r; left += l }
      }
    }
    const J = left + right
    return D.map((d) => { let s = -d[i]; for (let k = i - left; k <= i + right; k++) s += d[k]; return Math.sqrt(J / (J + 1)) * (d[i] - s / J) })
  })
}
interface Local { R: number[][]; w: number[]; inv: Float64Array; beta: number[][]; res: number[][]; at: number[] }
function local(s: Side, c: number, o: number, h: number, residuals = true): Local {
  const at = s.x.flatMap((v, i) => (weight(v, c, h) > 0 ? [i] : []))
  if (new Set(at.map((i) => s.x[i])).size < o + 1) throw new ModelError('tooFewRows', '')
  const x = at.map((i) => s.x[i])
  const w = x.map((v) => weight(v, c, h))
  const R = x.map((v) => powers(v - c, o))
  const inv = gram(R, w)
  const D = s.D.map((d) => at.map((i) => d[i]))
  const beta = D.map((d) => { const u = R[0].map((_, j) => R.reduce((t, r, l) => t + w[l] * r[j] * d[l], 0)); return u.map((_, i) => u.reduce((t, v, j) => t + inv[i * (o + 1) + j] * v, 0)) })
  return { R, w, inv, beta, at, res: residuals ? neighbors(x, D, at.map((i) => s.same[i]), at.map((i) => s.order[i])) : [] }
}
/** Variância do coeficiente `k`, com `s` juntando o resultado e quem recebeu. */
function spreadAt(m: Local, s: number[], k: number, Q = m.R.map((r, l) => r.map((v) => v * m.w[l]))): number {
  const size = Q[0].length
  return Q.reduce((t, r, l) => { const e = m.res[l].reduce((a, v, j) => a + v * s[j], 0); const u = r.reduce((a, v, j) => a + m.inv[k * size + j] * v, 0); return t + (u * e) ** 2 }, 0)
}
/** Junta resultado e tratamento: sozinho, o salto do resultado; com quem recebeu, a razão entre os dois saltos. */
const joint = (y: number, t?: number) => (t === undefined ? [1] : [1 / t, -y / t ** 2])
/** Variância e viés de um lado, as peças da distância que minimiza o erro. */
function piece(s: Side, c: number, o: number, nu: number, top: number, hV: number, hB: number, scale: number) {
  const a = local(s, c, o, hV)
  const mix = joint(a.beta[0][nu], a.beta[1]?.[nu])
  const VV = spreadAt(a, mix, nu)
  const v = a.R[0].map((_, j) => a.R.reduce((t, r, l) => t + a.w[l] * r[j] * (r[1] / hV) ** (o + 1), 0))
  const constant = v.reduce((t, x, j) => t + a.inv[nu * (o + 1) + j] * x, 0) * hV ** nu
  const b = local(s, c, top, hB, scale > 0)
  const B = Math.sqrt(2 * (o + 1 - nu)) * constant * b.beta.reduce((t, x, j) => t + mix[j] * x[top], 0)
  const noise = scale > 0 ? 2 * (o + 1 - nu) * 3 * constant ** 2 * spreadAt(b, mix, top) : 0
  return { V: (2 * nu + 1) * hV ** (2 * nu + 1) * VV, B, R: noise, rate: 1 / (2 * o + 3) }
}
const quantile2 = (x: number[], p: number) => { const k = x.length * p; const i = Math.floor(k); return Math.abs(k - i) < 1e-12 ? (x[i - 1] + x[i]) / 2 : x[i] }

export interface Jump { effect: number; b: number; se: number; p: number; low: number; high: number }
export interface Cutoff { h: number; bias: number; inside: [number, number]; jump: Jump; first?: Jump; /** Médias por faixa, para o gráfico, e as retas dentro da distância. */ bins: [number, number][]; lines: [number, number][][] }
/** O salto no ponto de corte, com a distância escolhida pelos dados e o intervalo corrigido de Calonico, Cattaneo e Titiunik. */
export function cutoff(x: Float64Array, y: Float64Array, c: number, t?: Float64Array, given?: { h: number; b: number }): Cutoff {
  const order = [...x.keys()].sort((a, b) => x[a] - x[b])
  const cut = (own: number[], D: Float64Array[]) => side(own.map((i) => x[i]), D.map((d) => own.map((i) => d[i])))
  const [lo, hi] = [order.filter((i) => x[i] < c), order.filter((i) => x[i] >= c)]
  if (lo.length < 10 || hi.length < 10) throw new ModelError('cutoffSide', '')
  const change = (own: number[]) => !!t && own.some((i) => t[i] !== t[own[0]])
  const choose = (): { h: number; b: number } => {
    // Quando um lado recebe sempre igual, a distância é a da comparação simples.
    const D = t && change(lo) && change(hi) ? [y, t] : [y]
    const S = [cut(lo, D), cut(hi, D)]
    const n = x.length
    const sorted = order.map((i) => x[i])
    const m = mean(x)
    const sd = Math.sqrt(sorted.reduce((s, v) => s + (v - m) ** 2, 0) / (n - 1))
    const far = [c - sorted[0], sorted[n - 1] - c]
    const limit = Math.max(...far)
    const kinds = S[0].distinct.length + S[1].distinct.length
    const repeated = S.some((s) => 1 - s.distinct.length / s.x.length >= 0.2)
    // Com muitos valores repetidos, cada lado precisa de ao menos dez valores diferentes.
    const least = repeated ? Math.max(...S.map((s) => { const d = s.distinct.map((v) => Math.abs(v - c)).sort((a, b) => a - b); return d[Math.min(10, d.length) - 1] * (1 + 1.49e-8) })) : 0
    const clip = (v: number) => Math.max(least, Math.min(limit, v))
    const pilot = clip(2.576 * Math.min(sd, (quantile2(sorted, 0.75) - quantile2(sorted, 0.25)) / 1.349 || sd) * kinds ** -0.2)
    const pick = (o: number, nu: number, top: number, hB: (i: number) => number, scale: number) => {
      const [l, r] = S.map((s, i) => piece(s, c, o, nu, top, pilot, hB(i), scale))
      return clip(((l.V + r.V) / ((r.B - l.B) ** 2 + scale * (r.R + l.R))) ** l.rate)
    }
    const d = pick(3, 3, 4, (i) => far[i] * (1 + 1.49e-8), 0)
    const b = pick(2, 2, 3, () => d, 1)
    return { h: pick(1, 0, 2, () => b, 1), b }
  }
  const { h, b } = given ?? choose()
  const S = [cut(lo, t ? [y, t] : [y]), cut(hi, t ? [y, t] : [y])]
  const wide = Math.max(h, b)
  const fits = S.map((s) => {
    const at = s.x.flatMap((v, i) => (Math.abs(v - c) <= wide ? [i] : []))
    const own = side(at.map((i) => s.x[i]), s.D.map((d) => at.map((i) => d[i])))
    const [wh, wb] = [own.x.map((v) => weight(v, c, h)), own.x.map((v) => weight(v, c, b))]
    const enough = (w: number[], k: number) => new Set(own.x.filter((_, i) => w[i] > 0)).size >= k
    if (!enough(wh, 2) || !enough(wb, 3)) throw new ModelError('tooFewRows', '')
    const R = own.x.map((v) => powers(v - c, 2))
    const invP = gram(R.map((r) => r.slice(0, 2)), wh)
    const invQ = gram(R, wb)
    const L = [0, 1].map((j) => R.reduce((s2, r, i) => s2 + wh[i] * r[j] * (r[1] / h) ** 2, 0))
    const P = R.map((r, i) => [wh[i], wh[i] * r[1]])
    const Q = R.map((r, i) => { const m = wb[i] * (invQ[6] * r[0] + invQ[7] * r[1] + invQ[8] * r[2]); return [0, 1].map((j) => P[i][j] - h * h * m * L[j]) })
    const beta = (W: number[][]) => own.D.map((d) => { const u = [0, 1].map((j) => W.reduce((s2, r, i) => s2 + r[j] * d[i], 0)); return [0, 1].map((i) => invP[i * 2] * u[0] + invP[i * 2 + 1] * u[1]) })
    const res = neighbors(own.x, own.D, own.same, own.order)
    const own2: Local = { R: P, w: wh, inv: invP, beta: [], res, at: [] }
    return { plain: beta(P), fixed: beta(Q), noise: (mix: number[], W: 'P' | 'Q') => spreadAt(own2, mix, 0, W === 'P' ? P : Q), inside: wh.filter((v) => v > 0).length }
  })
  const step = (k: 'plain' | 'fixed', j: number) => fits[1][k][j][0] - fits[0][k][j][0]
  const tell = (effect: number, shifted: number, mix: number[]): Jump => {
    const se = Math.sqrt(fits[0].noise(mix, 'Q') + fits[1].noise(mix, 'Q'))
    return { effect, b: shifted, se, p: 2 * (1 - normalCdf(Math.abs(shifted / se))), low: shifted - 1.959963984540054 * se, high: shifted + 1.959963984540054 * se }
  }
  const [Y, YB] = [step('plain', 0), step('fixed', 0)]
  let jump: Jump
  let first: Jump | undefined
  if (t) {
    const [T, TB] = [step('plain', 1), step('fixed', 1)]
    if (!(Math.abs(T) > 1e-8)) throw new ModelError('noJump', '')
    const mix = joint(Y, T)
    jump = tell(Y / T, Y / T - (mix[0] * (Y - YB) + mix[1] * (T - TB)), mix)
    first = tell(T, TB, [0, 1])
  } else jump = tell(Y, YB, [1])
  const bins = S.flatMap((s, i): [number, number][] => {
    const [from, to] = i ? [c, s.x.at(-1)!] : [s.x[0], c]
    const k = Math.min(20, Math.max(5, Math.floor(Math.sqrt(s.x.length))))
    return Array.from({ length: k }, (_, j) => { const [a, b2] = [from + ((to - from) * j) / k, from + ((to - from) * (j + 1)) / k]; const own = s.x.flatMap((v, r) => (v >= a && (v < b2 || (j === k - 1 && v <= b2)) ? [s.D[0][r]] : [])); return own.length ? [(a + b2) / 2, mean(own)] as [number, number] : null }).filter((v) => v !== null)
  })
  const lines = fits.map((f, i): [number, number][] => { const end = i ? Math.min(h, S[1].x.at(-1)! - c) : -Math.min(h, c - S[0].x[0]); const p = f.plain[0]; const two: [number, number][] = [[c, p[0]], [c + end, p[0] + end * p[1]]]; return i ? two : two.reverse() })
  return { h, bias: b, inside: [fits[0].inside, fits[1].inside], jump, ...(first ? { first } : {}), bins, lines }
}
/** McCrary: há gente demais logo depois do corte, sinal de que alguém escolheu o lado? */
export function crowding(x: Float64Array, c: number): { log: number; se: number; p: number } | null {
  const n = x.length
  const m = mean(x)
  const sd = Math.sqrt(x.reduce((s, v) => s + (v - m) ** 2, 0) / (n - 1))
  const wide = 2 * sd / Math.sqrt(n)
  const [least, most] = [x.reduce((a, v) => Math.min(a, v)), x.reduce((a, v) => Math.max(a, v))]
  const from = Math.floor((least - c) / wide)
  const to = Math.floor((most - c) / wide)
  const count = new Float64Array(to - from + 1)
  x.forEach((v) => { count[Math.floor((v - c) / wide) - from]++ })
  const cells = Array.from(count, (k, i) => ({ x: c + (from + i) * wide + wide / 2, f: k / n / wide, left: from + i < 0 }))
  try {
    const span = (left: boolean) => {
      const own = cells.filter((v) => v.left === left)
      if (own.length < 7) throw new ModelError('tooFewRows', '')
      const scale = Math.max(...own.map((v) => Math.abs(v.x - c)))
      const P = [0, 1, 2, 3, 4].map((k) => Float64Array.from(own, (v) => ((v.x - c) / scale) ** k))
      const r = plain(P, Float64Array.from(own, (v) => v.f))
      const bend = own.reduce((s, v) => { const u = (v.x - c) / scale; return s + ((2 * r.b[2] + 6 * r.b[3] * u + 12 * r.b[4] * u * u) / scale ** 2) ** 2 }, 0)
      return 3.348 * (((r.rss / (own.length - 5)) * (left ? c - (least < c ? cells[0].x - wide / 2 : c) : cells.at(-1)!.x + wide / 2 - c)) / bend) ** 0.2
    }
    const h = (span(true) + span(false)) / 2
    const edge = (left: boolean) => {
      const own = cells.filter((v) => v.left === left && Math.abs(v.x - c) < h)
      if (own.length < 3) throw new ModelError('tooFewRows', '')
      const w = own.map((v) => Math.sqrt(1 - Math.abs(v.x - c) / h))
      return plain([Float64Array.from(w), Float64Array.from(own, (v, i) => w[i] * (v.x - c))], Float64Array.from(own, (v, i) => w[i] * v.f)).b[0]
    }
    const [l, r] = [edge(true), edge(false)]
    if (!(l > 0 && r > 0)) return null
    const log = Math.log(r) - Math.log(l)
    const se = Math.sqrt((1 / (n * h)) * (24 / 5) * (1 / r + 1 / l))
    return { log, se, p: 2 * (1 - normalCdf(Math.abs(log / se))) }
  } catch { return null }
}
