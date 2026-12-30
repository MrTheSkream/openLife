import { expect, test } from 'vitest'
process.env.PUBLIC_URL = 'https://life.test'
const { isPublic, readRecipe, safeGet } = await import('../server/src/fetch.ts'), { openDb } = await import('../server/src/db.ts'), { Store } = await import('../server/src/store.ts'), { dueNow } = await import('../server/src/push.ts'), { buildApp } = await import('../server/src/app.ts')
test('addresses of the machine and its network are refused', async () => {
  for (const a of ['127.0.0.1', '10.1.2.3', '192.168.1.1', '169.254.169.254', '::1', 'fd00::1', '::ffff:127.0.0.1', '0.0.0.0']) expect(isPublic(a), a).toBe(false)
  expect(isPublic('93.184.216.34')).toBe(true)
  for (const u of ['http://example.com', 'https://127.0.0.1/', 'https://localhost/', 'https://[::1]/', 'file:///etc/passwd', 'https://a:b@example.com', 'https://example.com:8443']) await expect(safeGet(u), u).rejects.toThrow()
})
test('recipe pages', () => {
  const r = readRecipe(`<script type="application/ld+json">{"@graph":[{"@type":["Recipe"],"name":"Poulet &amp; riz","recipeYield":"4 personnes","recipeIngredient":["500 g de poulet","200 g de riz"],"recipeInstructions":[{"@type":"HowToStep","text":"Cuire <b>tout</b>"}]}]}</script>`)!
  expect(r).toEqual({ name: 'Poulet & riz', servings: 4, ingredients: ['500 g de poulet', '200 g de riz'], steps: 'Cuire tout' }); expect(readRecipe('<p>rien</p>')).toBeNull()
})
const user = () => { const db = openDb(':memory:'), s = new Store(db); db.prepare("INSERT INTO users(id,name,created) VALUES('u','u',1)").run(); return { db, s } }
test('reminders ring at the person\'s own time, and only when useful', () => {
  const { s } = user(); s.put('u', 'profile', 'me', { timeZone: 'Europe/Paris', reminders: { weigh: { on: true, time: '08:00' }, train: { on: true, time: '08:00' } } }); s.put('u', 'plan', 'me', { mode: 'week', week: { 3: ['r'] } })
  const at = new Date('2026-12-30T07:00:00Z'); expect(dueNow(s, 'u', at).map(x => x.tag)).toEqual(['weigh', 'train'])
  s.put('u', 'weight', 'w', { date: '2026-12-30', kg: 90 }); expect(dueNow(s, 'u', at).map(x => x.tag)).toEqual(['train']); expect(dueNow(s, 'u', new Date('2026-12-30T08:00:00Z'))).toEqual([])
})
test('coach link: reads one person, escapes text, can be cut', async () => {
  const { app, auth, store } = buildApp(openDb(':memory:'), { setupCode: 'S' }), j = async (p: string, o: RequestInit = {}, t = '') => app.request(`https://life.test${p}`, { ...o, headers: { 'content-type': 'application/json', ...(t ? { authorization: `Bearer ${t}` } : {}) } })
  const { token, user } = await (await j('/api/auth/register', { method: 'POST', body: JSON.stringify({ name: 'ada', password: 'long enough pass', code: 'S', device: 't' }) })).json() as any
  store.put(user.id, 'diary', 'd', { date: new Date().toISOString().slice(0, 10), slot: 'lunch', name: '<img src=x onerror=1>', nutrients: { energy: 600 } })
  const { url } = await (await j('/api/shares', { method: 'POST', body: '{"label":"coach"}' }, token)).json() as any, path = new URL(url).pathname
  const page = await (await j(path)).text(); expect(page).toContain('&lt;img'); expect(page).not.toContain('<img')
  const { shares } = await (await j('/api/shares', {}, token)).json() as any; await j(`/api/shares/${shares[0].id}`, { method: 'DELETE' }, token); expect((await j(path)).status).toBe(404); void auth
})
