// The live workout on an emulator started by scripts/emulator.sh, from the real page to the lock screen and back.
// Run it like android.mjs, signed in, with a routine planned. Screenshots go to the folder given. node e2e/phone.mjs <folder>
import { _android } from 'playwright'
const out = process.argv[2] ?? '.', P = 'app.openlife', [d] = await _android.devices(), sh = async c => (await d.shell(c)).toString(), rest = ms => new Promise(r => setTimeout(r, ms))
const page = async () => { const p = await (await d.webView({ pkg: P })).page(); p.setDefaultTimeout(10000); return p }, step = async (n, f) => { try { await f(); console.log('ok  ', n) } catch (e) { console.log('FAIL', n, String(e).split('\n')[0]); await d.screenshot({ path: `${out}/fail-${n.replace(/\W+/g, '-')}.png` }) } }
await sh(`pm grant ${P} android.permission.POST_NOTIFICATIONS`); await sh(`am start -n ${P}/.MainActivity`); await rest(2500); let p = await page()
const state = () => p.evaluate(() => new Promise(r => { const q = indexedDB.open(`openlife-${JSON.parse(localStorage.getItem('ol.session')).user?.id ?? 'local'}`); q.onsuccess = () => { const g = q.result.transaction('records').objectStore('records').getAll(); g.onsuccess = () => { const w = g.result.find(x => x.kind === 'workout' && x.data?.active); r(w ? w.data.exercises.flatMap(e => e.sets).filter(s => s.done).length : -1) } } }))
const until = async (what, f) => { for (let i = 0; i < 40; i++) { if (await f()) return; await rest(250) } throw new Error(`timed out: ${what}`) }, notes = async () => sh('dumpsys notification --noredact')
await step('start a workout', async () => { await p.evaluate(() => { location.hash = '/train' }); await p.getByRole('button', { name: /^(Commencer|Start|Reprendre la séance|Resume the workout|Push)$/ }).first().click(); await until('notification', async () => (await notes()).includes('id=4201')) })
/** Presses a button of the system itself, found in what the screen reader sees. */
const press = async re => {
  for (let i = 0; i < 12; i++) {
    await sh('uiautomator dump /sdcard/u.xml'); const x = await sh('cat /sdcard/u.xml')
    for (const n of x.split('<node').slice(1)) { const t = n.match(/ text="([^"]*)"/)?.[1] || n.match(/content-desc="([^"]*)"/)?.[1] || '', b = n.match(/bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/); if (b && re.test(t)) { await sh(`input tap ${(+b[1] + +b[3]) / 2 | 0} ${(+b[2] + +b[4]) / 2 | 0}`); return } }
    await rest(500)
  }
  throw new Error(`no button ${re}`)
}
const before = await state()
await step('tick it on the lock screen', async () => { await sh('input keyevent 223'); await rest(1200); await sh('input keyevent 224'); await rest(1500); await d.screenshot({ path: `${out}/lock.png` }); await press(/^(Fait|Done)$/); await rest(1500); await d.screenshot({ path: `${out}/lock-rest.png` }); await sh('wm dismiss-keyguard'); await rest(1200); p = await page(); await until('ticked in the app', async () => (await state()) === before + 1) })
await step('ticked with the app killed, filed when it opens again', async () => { await sh('input keyevent 3'); await rest(800); await sh(`am kill ${P}`); await rest(800); await sh('cmd statusbar expand-notifications'); await rest(1000); await press(/^(Fait|Done)$/); await rest(1000); await sh('cmd statusbar collapse'); await sh(`am start -n ${P}/.MainActivity`); await rest(3500); p = await page(); await until('filed', async () => (await state()) === before + 2) })
process.exit(0)
