// Frames of the short film in the README, from the online demo: node e2e/film.mjs <url> <folder>
import { chromium } from 'playwright'
import { writeFileSync } from 'node:fs'
const [, , url, out] = process.argv, b = await chromium.launch()
const c = await b.newContext({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 1, locale: 'en-GB', timezoneId: 'Europe/Paris', isMobile: true, hasTouch: true }), p = await c.newPage()
const evening = new Date(); evening.setHours(18, 40, 0, 0); await p.clock.install({ time: evening })
const frames = [], wait = async ms => { await p.clock.runFor(ms); await p.waitForTimeout(Math.min(ms, 900)) }
const shot = async (show, settle = 400) => { await wait(settle); const f = `f${String(frames.length).padStart(3, '0')}.png`; await p.screenshot({ path: `${out}/${f}` }); frames.push([f, show]) }
await p.goto(url); await wait(3000); await p.locator('.demo').waitFor(); await p.addStyleTag({ content: '.demo{display:none!important}' }); await wait(1500)
// A meal in plain words
await shot(1800); await p.locator('.plus').click(); await shot(900); await p.getByText('Describe the meal').click(); await shot(500)
const meal = '2 eggs, 150 g rice and 200 g skyr', box = p.locator('textarea')
for (let i = 4; i < meal.length + 4; i += 4) { await box.fill(meal.slice(0, i)); await shot(90, 60) }
await shot(500); await p.getByRole('button', { name: 'Find the foods' }).click(); await p.waitForTimeout(2500); await shot(2000, 600)
await p.locator('.sheet .btn.p').last().click(); await p.goto(`${url}#/`); await shot(1900, 5000)
// A workout
await p.goto(`${url}#/train`); await shot(1500, 800); await p.getByRole('button', { name: 'Start', exact: true }).first().click(); await shot(1100, 1500)
for (let i = 1; i <= 2; i++) { await p.locator('.ck').nth(i - 1).click(); await shot(900, 500); await shot(700, 20000) }
// What it adds up to
await p.goto(`${url}#/stats`); await shot(2000, 1200); await p.goto(`${url}#/weight`); await shot(1700, 900); await p.goto(`${url}#/sleep`); await shot(1900, 900)
writeFileSync(`${out}/frames.json`, JSON.stringify(frames)); await b.close()
