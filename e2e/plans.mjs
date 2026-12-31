// Weeks that take turns, goals, a routine deleted from the plan, body weight in the volume, and an assistant changing the running workout. node e2e/plans.mjs <url> <folder>
import { chromium } from 'playwright'
const [, , url, out] = process.argv, dark = !!process.env.DARK, b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 1.5, locale: 'fr-FR', timezoneId: 'Europe/Paris', hasTouch: true, isMobile: true, colorScheme: dark ? 'dark' : 'light' })
const p = await ctx.newPage(), errors = []; p.setDefaultTimeout(15000); p.on('pageerror', e => errors.push(String(e))); p.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
let n = 0; const shot = async (name, full) => { await p.waitForTimeout(450); const wide = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); await p.screenshot({ path: `${out}/w${String(++n).padStart(2, '0')}-${name}${dark ? '-dark' : ''}.png`, fullPage: !!full }); if (wide > 0) throw new Error(`too wide by ${wide}`) }
const step = async (name, f) => { try { await f(); console.log('ok  ', name) } catch (e) { console.log('FAIL', name, String(e).split('\n').slice(0, 5).join(' ')); await p.screenshot({ path: `${out}/w-fail-${name.replace(/\W+/g, '-')}.png` }).catch(() => {}); console.log('errors', errors); await b.close(); process.exit(1) } }
const B = (t, o = {}) => p.getByRole('button', { name: t, ...o }), D = () => p.getByRole('dialog').last(), nav = async h => { await p.goto(`${url}/#${h}`); await p.waitForTimeout(500) }, see = t => p.getByText(t).first().waitFor(), is = (a, w, what) => { if (JSON.stringify(a) !== JSON.stringify(w)) throw new Error(`${what}: ${JSON.stringify(a)} instead of ${JSON.stringify(w)}`) }
const records = kind => p.evaluate(k => fetch(`/api/records/${k}`).then(r => r.json()), kind).then(r => r.records), put = (kind, id, data) => p.evaluate(([k, i, d]) => fetch(`/api/records/${k}/${i}`, { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify(d) }).then(async r => { if (!r.ok) throw new Error(k + await r.text()) }), [kind, id, data])
const until = async (what, f) => { for (let i = 0; i < 40; i++) { const x = await f(); if (x) return x; await p.waitForTimeout(400) } throw new Error(`timed out: ${what}`) }, reload = async () => { await p.waitForTimeout(1200); await p.reload(); await p.locator('.tabs,.top').first().waitFor(); await p.waitForTimeout(1200) }, day = d => new Date(Date.now() - d * 864e5).toLocaleDateString('en-CA', { timeZone: 'Europe/Paris' })
const plan = async f => until('plan', async () => { const x = (await records('plan'))[0]?.data; return x && f(x) ? x : null })
let token; const mcp = async (name, args = {}) => { const r = await fetch(`${url}/mcp`, { method: 'POST', headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json', accept: 'application/json, text/event-stream' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } }) }), t = await r.text(), j = JSON.parse(t.startsWith('{') ? t : t.split('\n').find(l => l.startsWith('data:')).slice(5)); if (!j.result || j.result.isError) throw new Error(`${name}: ${t.slice(0, 400)}`); return JSON.parse(j.result.content[0].text) }

await p.goto(url)
await step('sign up, three routines, a weight', async () => {
  await p.getByLabel('Nom', { exact: true }).fill('zoe'); await p.getByLabel(/Mot de passe/).last().fill('un mot de passe solide'); await p.getByLabel(/Code d’installation/).fill('SETUP12345'); await B('Créer mon compte').click(); await see('Bienvenue'); await p.waitForTimeout(1500)
  token = await p.evaluate(() => fetch('/api/tokens', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ label: 'assistant', grants: { train: 'write' } }) }).then(r => r.json())).then(r => r.token)
  const set = (reps, kg) => ({ type: 'work', reps, ...(kg ? { kg } : {}) }), item = (exerciseId, ...sets) => ({ exerciseId, restSec: 60, sets })
  await put('routine', 'ra', { name: 'Haut lourd', items: [item('bench-press', set(5, 80), set(5, 80)), item('dip', set(8), set(8))] }); await put('routine', 'rb', { name: 'Haut léger', items: [item('pull-up', set(10))] }); await put('routine', 'rc', { name: 'À jeter', items: [item('squat', set(5, 60))] }); await put('weight', 'k', { date: day(3), kg: 80 })
  await put('workout', 'w1', { date: day(2), name: 'Tractions', exercises: [{ exerciseId: 'pull-up', name: 'Tractions', sets: [{ type: 'work', reps: 10, done: true }] }, { exerciseId: 'bench-press', name: 'Développé couché', sets: [{ type: 'work', reps: 5, kg: 80, done: true }] }] }); await reload()
})
await step('the body counts in the volume', async () => { await nav('/history'); await see('1 200 kg'); await nav('/workout/w1'); await see(/Le volume compte ton poids/); await shot('volume') })
await step('two weeks take turns', async () => {
  await nav('/plan'); await p.getByText('Lundi', { exact: true }).click(); await D().getByRole('button', { name: 'Haut lourd' }).click(); await D().getByRole('button', { name: 'À jeter' }).click(); await D().getByRole('button', { name: 'OK' }).click(); await shot('one-week')
  await B('Alterner avec une autre semaine').click(); await see('Les 2 semaines se suivent'); await p.getByText('Lundi', { exact: true }).click(); await see('Lundi, semaine 2'); await D().getByRole('button', { name: 'Haut lourd' }).click(); await D().getByRole('button', { name: 'Haut léger' }).click(); await D().getByRole('button', { name: 'OK' }).click(); await shot('two-weeks')
  const x = await plan(x => x.weeks?.[0]?.[1]?.includes('rb')); is(x.week['1'], ['ra', 'rc'], 'first week untouched'); is(x.weeks[0]['1'], ['rc', 'rb'], 'second week')
  await B('C’est cette semaine').click(); await see('Semaine 2 · en cours'); await B(/^Semaine 1/).click(); await see('Haut lourd + À jeter'); await nav('/calendar'); await shot('calendar')
})
await step('a routine deleted leaves the plan, undo brings both back', async () => {
  await nav('/routine/rc'); await p.getByRole('button', { name: 'Supprimer' }).first().click(); await D().getByRole('button', { name: 'Supprimer' }).click(); await plan(x => !JSON.stringify([x.week, x.weeks]).includes('rc')); await B('Annuler').click(); await plan(x => JSON.stringify([x.week, x.weeks]).includes('rc')); await until('routine back', async () => (await records('routine')).some(r => r.id === 'rc'))
  await nav('/plan'); await B(/^Semaine 1/).click(); await B('Retirer la semaine 1').click(); const x = await plan(x => !x.weeks); is(x.week['1'], ['rc', 'rb'], 'the other week stays')
})
await step('a goal, and how close it is', async () => {
  await nav('/exercise/bench-press'); await B('Me fixer un objectif').click(); await D().getByLabel(/^Poids/).fill('100'); await shot('goal-sheet'); await D().getByRole('button', { name: 'Enregistrer' }).click(); await see(/Ton meilleur : 80 kg/); await p.getByText('Mon objectif').scrollIntoViewIfNeeded(); await shot('goal'); await nav('/strength'); await see('Mes objectifs'); await shot('goals')
  is((await until('goal', async () => (await records('exercisePref')).find(x => x.data.goal))).data.goal.kg, 100, 'goal')
})
await step('an assistant changes the running workout, the app follows', async () => {
  await nav('/routine/ra'); await B('Commencer').click(); await see('Terminer'); await until('running', async () => (await mcp('get_live_workout')).running)
  await mcp('change_live_workout', { actions: [{ type: 'done', ex: 1, set: 1, reps: 6 }, { type: 'replace', ex: 2, exerciseId: 'dip', by: 'push-up' }] })
  await see('Séance changée par ton assistant'); await see(/Pompes/); await p.locator('.set.done').first().waitFor(); await p.getByRole('timer', { name: 'Repos' }).waitFor(); await shot('assistant')
  // The app goes on from there, and what it ticks reaches the assistant.
  await p.locator('#ex-0 .set').nth(2).getByRole('button').last().click(); await until('second set', async () => (await mcp('get_live_workout')).setsDone === 2)
  await B('Terminer').click(); await D().getByRole('button', { name: 'Terminer' }).click(); await see('Séance terminée'); await until('finished', async () => !(await mcp('get_live_workout')).running); const w = (await records('workout')).find(x => x.data.routineId === 'ra').data; is(w.exercises.length, 1, 'only what was done'); is(w.asked, undefined, 'nothing left behind')
})
if (errors.length) { console.log('FAIL page errors', errors); process.exit(1) }
await b.close()
