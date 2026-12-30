// Colhe o texto do relatório de cada exemplo, nos dois idiomas, para roteiro.mjs conferir os números das falas.
//   BASE=<pasta> node colher.mjs 'data:types verbal' 'model:nca corp' ...
// PLSWEB_URL: endereço da ferramenta (padrão http://127.0.0.1:5187/).
import fs from 'node:fs'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
const { chromium } = createRequire(fileURLToPath(new URL('../../../frontend/package.json', import.meta.url)))('@playwright/test')
const base = process.env.BASE
if (!base) throw new Error('defina BASE')
fs.mkdirSync(base, { recursive: true })
const caminho = ['/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/opt/pw-browsers/chromium'].find((p) => fs.existsSync(p))
const b = await chromium.launch({ executablePath: caminho })
for (const id of process.argv.slice(2)) for (const [lang, locale] of [['pt', 'pt-BR'], ['en', 'en-US']]) {
  const nome = `${base}/${id.replace(/[^\w]+/g, '_')}.${lang}`
  const c = await b.newContext({ viewport: { width: 1440, height: 900 }, locale }), p = await c.newPage()
  try {
    await p.goto(process.env.PLSWEB_URL ?? 'http://127.0.0.1:5187/'); await p.locator('.hero').waitFor()
    await p.locator(`.start-gallery [data-recipe="${id}"]`).evaluate((e) => e.click())
    const d = p.getByRole('dialog'); await d.waitFor(); await p.waitForTimeout(500)
    await d.locator('details.more').evaluateAll((l) => l.forEach((e) => { e.open = true }))
    await p.waitForTimeout(200)
    const campos = await d.evaluate((e) => [`JANELA ${e.innerText.split('\n').slice(0, 3).join(' | ')}`, ...[...e.querySelectorAll('.field')].map((f, i) => `campo ${i}: ${f.innerText.replace(/\s*\n\s*/g, ' | ').slice(0, 700)}${[...f.querySelectorAll('input,select')].filter((x) => x.checked || x.tagName === 'SELECT' || x.type === 'number' || x.type === 'text').map((x) => ` [${x.tagName === 'SELECT' ? x.selectedOptions[0]?.text : x.type === 'checkbox' || x.type === 'radio' ? x.closest('label')?.innerText : x.value}]`).join('').slice(0, 500)}`), ...[...e.querySelectorAll('details.more > summary')].map((s) => `dobra da janela: ${s.innerText}`)].join('\n'))
    await p.screenshot({ path: `${nome}.janela.png` })
    const t0 = Date.now()
    await d.getByRole('button', { name: lang === 'pt' ? 'Iniciar' : 'Start', exact: true }).click(); await d.waitFor({ state: 'detached' }); await p.waitForTimeout(300)
    await p.locator('.job').waitFor({ state: 'detached', timeout: 200000 }); await p.locator('.report-body h1').waitFor({ timeout: 60000 }); await p.waitForTimeout(400)
    const seg = ((Date.now() - t0) / 1000).toFixed(1)
    const rel = await p.evaluate(() => {
      const r = document.querySelector('.report-body'), s = []
      r.querySelectorAll('details.more').forEach((e, i) => { s.push(`dobra ${i}: ${e.querySelector('summary').innerText}`); e.open = true })
      r.querySelectorAll('section.advice li').forEach((e, i) => s.push(`conselho ${i}: ${e.innerText.replace(/\n+/g, ' / ')}`))
      r.querySelectorAll('section.criteria li').forEach((e, i) => s.push(`criterio ${i}: ${e.innerText.replace(/\n+/g, ' / ')}`))
      r.querySelectorAll('.report-table').forEach((t, i) => { s.push(`TABELA ${i}: ${t.querySelector('h3')?.innerText} ${t.closest('details') ? '(na dobra)' : ''}`); t.querySelectorAll('tr').forEach((l) => s.push(`  ${[...l.cells].map((x) => x.innerText.trim().replace(/\n/g, ' ')).join(' | ')}`)) })
      r.querySelectorAll('figure').forEach((f, i) => s.push(`FIGURA ${i}: ${f.innerText.slice(0, 200).replace(/\n/g, ' ')}`))
      return `${s.join('\n')}\n\nTEXTO\n${r.innerText}`
    })
    await p.locator('.report-body').screenshot({ path: `${nome}.png` })
    fs.writeFileSync(`${nome}.txt`, `${campos}\nlevou ${seg} s\n${rel}\n`); console.log(id, lang, seg, 's')
  } catch (e) { console.log('FALHOU', id, lang, e.message.split('\n')[0]); await p.screenshot({ path: `${nome}.FALHA.png` }) }
  await c.close()
}
await b.close()
