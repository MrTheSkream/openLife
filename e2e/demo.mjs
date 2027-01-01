// The online demo, served from a sub-folder like on GitHub Pages: node e2e/demo.mjs <url> <folder>
import { chromium } from 'playwright'
const [, , url, out] = process.argv, b = await chromium.launch(), bad = []
const ok = (n, x) => console.log(x ? 'ok  ' : 'FAIL', n)
for (const [locale, word] of [['en-GB', 'Demo,'], ['fr-FR', 'Démo']]) {
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale, timezoneId: 'Europe/Paris' }), p = await c.newPage()
  p.on('pageerror', e => bad.push(String(e))); p.on('response', r => { if (r.status() >= 400) bad.push(`${r.status()} ${r.url()}`) })
  await p.goto(url); await p.locator('.demo').waitFor({ timeout: 30000 })
  ok(`${locale}: opens on a filled day, no sign-in`, (await p.locator('.demo').innerText()).includes(word) && /\d{3} ?kcal|kcal/.test(await p.locator('main').innerText()))
  await p.waitForTimeout(1200); await p.screenshot({ path: `${out}/demo-${locale}.png` })
  for (const r of ['/food', '/train', '/health', '/weight', '/sleep', '/stats', '/exercise/bench-press', '/settings', '/history']) { await p.goto(`${url}#${r}`); await p.waitForTimeout(500); ok(`${locale}: ${r}`, (await p.locator('main').innerText()).length > 60) }
  await p.goto(`${url}#/add`); await p.waitForTimeout(400); await p.locator('input').first().fill(locale === 'fr-FR' ? 'banane' : 'banana'); await p.waitForTimeout(1500); ok(`${locale}: finds a food offline`, /banan/i.test(await p.locator('main').innerText()))
  await p.reload(); await p.locator('.demo').waitFor(); ok(`${locale}: still there after a reload`, !(await p.locator('main').innerText()).includes('NaN'))
  await p.goto(`${url}#/health`); await p.locator('.demo button').click(); await p.waitForTimeout(1500); ok(`${locale}: starts over`, /#\/?$/.test(p.url()) || !p.url().includes('health'))
  await c.close()
}
ok(`nothing missing, no error ${[...new Set(bad)].slice(0, 5).join(' | ')}`, !bad.length)
await b.close()
