// Drives the app on the emulator through its WebView. Env: SERVER, CODE
import { _android } from 'playwright'
const [device] = await _android.devices(), p = await (await device.webView({ pkg: 'app.openlife' })).page()
const errors = []; p.on('pageerror', e => errors.push(String(e))); p.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
const step = async (n, f) => { try { await f(); console.log('ok  ', n) } catch (e) { console.log('FAIL', n, String(e).split('\n')[0], (await p.locator('body').innerText()).slice(0, 300).replace(/\n/g, ' | ')) } }
console.log('page', p.url(), await p.evaluate(() => navigator.language + ' ' + innerWidth + 'x' + innerHeight + ' inset ' + getComputedStyle(document.documentElement).getPropertyValue('--st')))
await step('sign in with a code', async () => { await p.locator('input').first().fill(`${process.env.SERVER}#${process.env.CODE}`); await p.locator('button[type=submit]').click(); await p.locator('.tabs').waitFor({ timeout: 15000 }) })
await step('health status', async () => { await p.evaluate(() => { location.hash = '/connect' }); await p.waitForTimeout(1500); console.log((await p.locator('main').innerText()).replace(/\n+/g, ' | ').slice(0, 700)) })
await step('refresh', async () => { await p.locator('.btn.p').last().click(); await p.waitForTimeout(5000) })
await step('data on the server', async () => { const r = await p.evaluate(async () => { const s = JSON.parse(localStorage.getItem('ol.session')); return (await fetch(s.server + '/api/export', { headers: { authorization: `Bearer ${s.token}` } })).json() }); console.log(JSON.stringify(r.records.filter(x => ['health', 'weight'].includes(x.kind))).slice(0, 900)) })
await step('back to today', async () => { await p.evaluate(() => { location.hash = '/' }); await p.waitForTimeout(800) })
console.log('errors', errors); process.exit(0)
