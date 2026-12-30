import { chromium } from 'playwright'
const b = await chromium.launch(), PAGES = [['today', '/'], ['food', '/food'], ['train', '/train'], ['exercise', '/exercise/bench-press'], ['muscles', '/stats'], ['weight', '/weight'], ['sleep', '/sleep'], ['report', '/report']]
for (const [lang, port] of [['en', 7172], ['fr', 7173]]) for (const theme of ['light', 'dark']) {
  const c = await b.newContext({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 2, locale: lang === 'fr' ? 'fr-FR' : 'en-GB', timezoneId: 'Europe/Paris', colorScheme: theme, isMobile: true, hasTouch: true, reducedMotion: 'reduce' }), p = await c.newPage(), url = `http://localhost:${port}`
  const evening = new Date(); evening.setHours(18, 40, 0, 0); await p.clock.setFixedTime(evening)
  await p.goto(url); await p.locator('input').first().fill('Alex'); await p.locator('input[type=password]').fill('demo demo demo'); await p.locator('button[type=submit]').click(); await p.locator('.tabs').waitFor()
  await p.waitForFunction(() => document.body.innerText.includes('kcal') && !document.body.innerText.includes('0 / 0'), null, { timeout: 15000 }); await p.waitForTimeout(1500)
  for (const [name, h] of PAGES) { await p.goto(`${url}/#${h}`); await p.waitForTimeout(700); await p.screenshot({ path: `assets/screenshots/${lang}-${name}-${theme}.png` }) }
  const start = lang === 'fr' ? 'Commencer' : 'Start'; await p.goto(`${url}/#/train`); await p.waitForTimeout(400); const b1 = p.getByRole('button', { name: start, exact: true }).first(); if (await b1.count()) { await b1.click(); await p.waitForTimeout(900); for (const i of [0, 1]) { await p.locator('.set .ck').nth(i).click(); await p.waitForTimeout(250) } await p.waitForTimeout(5000) } else { await p.goto(`${url}/#/session`); await p.waitForTimeout(700) } await p.waitForTimeout(700); await p.screenshot({ path: `assets/screenshots/${lang}-session-${theme}.png` }); await p.waitForTimeout(1500); await c.close()
}
await b.close()
