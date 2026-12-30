/** Cartão com título e itens numerados; cada item aparece com revela(n). */
export const lista = (titulo, itens) => `<h1>${titulo}</h1><ul class="v-lista">${itens.map((x, i) => `<li data-p="${i + 1}"><b>${i + 1}</b><span>${x}</span></li>`).join('')}</ul>`
export const duas = (titulo, a, b) => `<h1>${titulo}</h1><div class="v-duas"><div class="v-caixa" data-p="1">${a}</div><div class="v-caixa" data-p="2">${b}</div></div>`
export const tabela = (titulo, cab, linhas, nota = '') => `<h1>${titulo}</h1><table><thead><tr>${cab.map((c) => `<th>${c}</th>`).join('')}</tr></thead><tbody>${linhas.map((l, i) => `<tr data-p="${i + 1}">${l.map((c, k) => (k ? `<td>${c}</td>` : `<th>${c}</th>`)).join('')}</tr>`).join('')}</tbody></table>${nota ? `<p><small>${nota}</small></p>` : ''}`

const el = (x, y, r, s, o = '') => `<g ${o}><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.6}" fill="#e4eff0" stroke="#1f5c66" stroke-width="3"/><text x="${x}" y="${y + 8}" text-anchor="middle" font-size="24" font-weight="700">${s}</text></g>`
const seta = (x1, y1, x2, y2, o = '', c = '#1c2b33', d = '') => `<path ${o} d="M${x1} ${y1}L${x2} ${y2}" stroke="${c}" stroke-width="4" stroke-dasharray="${d}" marker-end="url(#pt)" fill="none"/>`
const defs = '<defs><marker id="pt" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#1c2b33"/></marker></defs>'
const svg = (w, h, s) => `<svg viewBox="0 0 ${w} ${h}" style="width:100%;max-height:560px">${defs}${s}</svg>`
/** desenho(título, largura, altura, svg) monta o cartão inteiro; desenho.svg faz só a figura. */
export const desenho = Object.assign((titulo, w, h, s) => `<h1>${titulo}</h1>${svg(w, h, s)}`, { el, seta, defs, svg, caixa: (x, y, w, s, o = '') => `<g ${o}><rect x="${x}" y="${y}" width="${w}" height="46" rx="7" fill="#fff" stroke="#9aa8ae" stroke-width="2"/><text x="${x + w / 2}" y="${y + 31}" text-anchor="middle" font-size="21">${s}</text></g>` })

/** Cena de abertura: a pergunta grande e, abaixo, linhas que aparecem com revela(n). */
export const abre = (pergunta, ...linhas) => (t) => { const [x, ...r] = [pergunta, ...linhas].map((y) => t.L(...y)); return `<h1 style="font-size:60px">${x}</h1>${r.map((y, i) => `<p data-p="${i + 1}" style="font-size:33px;text-align:center;max-width:1100px">${y}</p>`).join('')}` }
/** Cena de lista: cada item é [resumo pt, resumo en, fala pt, fala en]. Serve para "Para guardar". */
export const itens = (titulo, lista_, antes = null, depois = null) => ({
  cartao: (t) => lista(t.L(...titulo), lista_.map((i) => t.L(i[0], i[1]))),
  falas: [...(antes ? [antes] : []), ...lista_.map((i, k) => [i[2], i[3], (t) => t.revela(k + 1)]), ...(depois ? [depois] : [])],
})
export const guardar = (lista_, proximo = null) => ({ nome: ['Resumo', 'Summary'], tela: ['cartão com os pontos principais.', 'card with the main points.'], ...itens(['Para guardar', 'To remember'], lista_, null, proximo) })
/** O que contar no artigo e o que evitar: mesmas listas de guardar(). */
export const relatar = (l, antes) => ({ nome: ['Como contar no artigo', 'How to report it'], tela: ['cartão com o que não pode faltar no texto.', 'card with what the text must include.'], ...itens(['No artigo, conte', 'In the paper, report'], l, antes) })
export const enganos = (l, antes) => ({ nome: ['Erros comuns', 'Common mistakes'], tela: ['cartão com os erros mais frequentes.', 'card with the most frequent mistakes.'], ...itens(['Erros comuns', 'Common mistakes'], l, antes) })
/** Em que situação usar e quando escolher outra análise. */
export const usar = (l, antes) => ({ nome: ['Quando usar', 'When to use it'], tela: ['cartão com as situações de uso.', 'card with when to use it.'], ...itens(['Quando usar', 'When to use it'], l, antes) })
/** Da aula 11 em diante, o exercício também é dito, antes do resumo. */
export const completa = (a, n) => {
  if (+n < 11) return a
  const cena = {
    nome: ['Agora é com você', 'Now it is your turn'], tela: ['cartão com o exercício.', 'card with the exercise.'],
    cartao: (t) => `<h1>${t.L('Agora é com você', 'Now it is your turn')}</h1><p style="font-size:36px;text-align:center;max-width:1050px;line-height:1.5">${t.L(...a.exercicio)}</p>`,
    falas: [a.convite ?? ['Agora é com você. Pause o vídeo e experimente, com o mesmo exemplo.', 'Now it is your turn. Pause the video and try it, with the same example.'], a.exercicio],
  }
  return { ...a, cenas: [...a.cenas.slice(0, -1), cena, ...a.cenas.slice(-1)] }
}
