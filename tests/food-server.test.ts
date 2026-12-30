import { mkdtempSync, rmSync } from 'node:fs'
import { createServer, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, afterEach, beforeAll, beforeEach, expect, test, vi } from 'vitest'
process.env.PUBLIC_URL = 'https://life.test'; process.env.TRUST_PROXY = 'true'; process.env.AI_LOCAL_NETWORK = 'true'
const { Ai, aiSettings } = await import('../server/src/ai.ts'), { openDb } = await import('../server/src/db.ts'), { buildApp } = await import('../server/src/app.ts'), { config } = await import('../server/src/config.ts'), { searchOff } = await import('../server/src/foods.ts'), { dueNow } = await import('../server/src/push.ts'), { profile } = await import('@openlife/shared/schema.ts')
let http: Server, seen: { url: string, headers: any, body: any }[] = [], reply: (url: string) => { status?: number, json: unknown }, s: ReturnType<typeof buildApp>, ai: InstanceType<typeof Ai>, token = ''
const dir = mkdtempSync(join(tmpdir(), 'ol-food-')), call = async (path: string, body?: unknown) => { const r = await s.app.request(`https://life.test${path}`, { method: body ? 'POST' : 'GET', headers: { ...(token ? { authorization: `Bearer ${token}` } : {}), 'content-type': 'application/json' }, ...(body ? { body: JSON.stringify(body) } : {}) }); return { status: r.status, j: await r.json() as any } }
beforeAll(async () => { http = createServer((q, r) => { let t = ''; q.on('data', c => t += c).on('end', () => { seen.push({ url: q.url!, headers: q.headers, body: t ? JSON.parse(t) : null }); const a = reply(q.url!); r.writeHead(a.status ?? 200, { 'content-type': 'application/json' }).end(JSON.stringify(a.json)) }) }); await new Promise<void>(ok => http.listen(0, '127.0.0.1', ok)) })
afterAll(() => { http.close(); rmSync(dir, { recursive: true, force: true }) })
beforeEach(async () => { seen = []; token = ''; const db = openDb(':memory:'); ai = new Ai(db, dir); s = buildApp(db, { setupCode: 'S1', ai }); token = (await call('/api/auth/register', { name: 'ada', password: 'long enough pass', code: 'S1', device: 't' })).j.token })
afterEach(() => { vi.unstubAllGlobals() })
const base = () => `http://127.0.0.1:${(http.address() as AddressInfo).port}`, chat = (o: unknown) => ({ json: { choices: [{ message: { content: JSON.stringify(o) } }] } }), image = { media: 'image/jpeg', data: 'AAAA' }

test('a meal photo is estimated, and nothing is written', async () => {
  expect(await call('/api/ai/meal', { image })).toMatchObject({ status: 409, j: { error: 'ai_not_configured' } })
  ai.save(aiSettings.parse({ provider: 'openai', model: 'm', url: base() })); const item = { name: 'Riz', grams: 200, kcal: 260, protein: 5, carbs: 57, fat: 0.6, fiber: null, sugar: null, satFat: null, salt: null }; reply = () => chat({ items: [item], unsure: 'La sauce' })
  const r = await call('/api/ai/meal', { image, note: 'avec du beurre', lang: 'fr' }); expect(r).toEqual({ status: 200, j: { items: [item], unsure: 'La sauce' } }); expect(JSON.stringify(seen[0]!.body)).toContain('avec du beurre')
  const all = (await call('/api/export')).j; expect(all.records).toEqual([])
  expect((await call('/api/ai/meal', {})).status).toBe(400); expect((await call('/api/ai/meal', { image: { media: 'image/svg+xml', data: 'AAAA' } })).status).toBe(400)
  reply = () => chat({ items: [{ ...item, kcal: -5 }], unsure: null }); expect(await call('/api/ai/meal', { image })).toMatchObject({ status: 502, j: { error: 'ai_bad_answer' } })
})
test('a label', async () => {
  ai.save(aiSettings.parse({ provider: 'openai', model: 'm', url: base() })); const l = { readable: true, name: 'Skyr', brand: null, liquid: false, per: '100', servingG: 150, kcal: 63, protein: 11, carbs: 4, fat: 0.2, fiber: null, sugar: 4, satFat: 0.1, salt: 0.1, caffeineMg: null, alcohol: null }; reply = () => chat(l)
  expect((await call('/api/ai/label', { image })).j).toEqual(l); token = 'nope'; expect((await call('/api/ai/label', { image })).status).toBe(401)
})
test('Hevy: one page at a time, the key goes only to Hevy', async () => {
  config.hevyUrl = base(); reply = u => u.includes('page=3') ? { status: 404, json: {} } : { json: { page: 1, page_count: 2, workouts: [{ title: 'Push' }] } }
  expect(await call('/api/import/hevy', { key: '0123-abcd', page: 1 })).toEqual({ status: 200, j: { workouts: [{ title: 'Push' }], pages: 2 } }); expect(seen[0]).toMatchObject({ url: '/v1/workouts?page=1&pageSize=10', headers: { 'api-key': '0123-abcd' } }); expect((await call('/api/import/hevy', { key: '0123-abcd', page: 3 })).j).toEqual({ workouts: [], pages: 2 })
  reply = () => ({ status: 401, json: {} }); expect(await call('/api/import/hevy', { key: '0123-abcd', page: 1 })).toEqual({ status: 400, j: { error: 'key' } })
})
test('products of one country, or of all', async () => {
  const urls: string[] = [], was = config.offline; config.offline = false; vi.stubGlobal('fetch', async (u: string) => { urls.push(decodeURIComponent(u)); return new Response('{"hits":[]}') })
  await searchOff('skyr nature', 5, 'france'); await searchOff('skyr nature', 5, 'world'); await searchOff('skyr nature', 6, 'x" OR a'); config.offline = was
  expect(urls[0]).toContain('q=skyr nature countries:"en:france"&'); expect(urls[1]).toContain('q=skyr nature&'); expect(urls[2]).toContain('q=skyr nature&')
})
test('reminders keep quiet at the hours chosen', () => {
  const at = (from: string, to: string, on = true) => { s.store.put('u', 'profile', 'me', profile.parse({ timeZone: 'Europe/Paris', reminders: { sleep: { on: true, time: '23:30' } }, quiet: { on, from, to } })); return dueNow(s.store, 'u', new Date('2026-01-05T22:30:00Z')).length }
  s.store.db.exec('PRAGMA foreign_keys=OFF'); expect(at('22:00', '07:00')).toBe(0); expect(at('00:00', '07:00')).toBe(1); expect(at('22:00', '07:00', false)).toBe(1)
})
