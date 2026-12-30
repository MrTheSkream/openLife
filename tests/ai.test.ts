import { mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs'
import { createServer, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll, beforeEach, expect, test } from 'vitest'
import { z } from 'zod'
process.env.PUBLIC_URL = 'https://life.test'; process.env.FOOD_LOOKUP = 'off'; process.env.TRUST_PROXY = 'true'; process.env.AI_LOCAL_NETWORK = 'true'
const { Ai, aiSettings } = await import('../server/src/ai.ts'), { openDb } = await import('../server/src/db.ts'), { buildApp } = await import('../server/src/app.ts'), { config } = await import('../server/src/config.ts'), { safeJson, isLan } = await import('../server/src/fetch.ts')

// A pretend provider on this machine. It remembers what it was sent and answers what the test asks for.
type Seen = { path: string, auth: string | undefined, body: any }
let http: Server, port = 0, seen: Seen[] = [], reply: (s: Seen) => { status?: number, json: unknown } = () => ({ json: {} })
beforeAll(async () => { http = createServer((q, r) => { let t = ''; q.on('data', c => t += c).on('end', () => { const s = { path: q.url!, auth: q.headers.authorization, body: t ? JSON.parse(t) : null }; seen.push(s); const a = reply(s); r.writeHead(a.status ?? 200, { 'content-type': 'application/json' }).end(JSON.stringify(a.json)) }) }); await new Promise<void>(ok => http.listen(0, '127.0.0.1', ok)); port = (http.address() as AddressInfo).port })
const dirs: string[] = [], dir = () => { const d = mkdtempSync(join(tmpdir(), 'ol-ai-')); dirs.push(d); return d }
afterAll(() => { http.close(); for (const d of dirs) rmSync(d, { recursive: true, force: true }) })
beforeEach(() => { seen = []; config.aiLocal = true })
const base = () => `http://127.0.0.1:${port}`, set = (x: object) => aiSettings.parse(x), schema = z.object({ name: z.string(), kcal: z.number().min(0) }), photo = { type: 'image' as const, media: 'image/jpeg' as const, data: 'AAAA' }
const ask = (ai: InstanceType<typeof Ai>) => ai.ask({ name: 'food', system: 'Read the photo.', messages: [{ role: 'user', content: [photo, { type: 'text', text: 'What is it?' }] }], schema })

test('nothing set up: says so', async () => { const ai = new Ai(openDb(':memory:'), dir()); expect(ai.status()).toEqual({ on: false }); await expect(ask(ai)).rejects.toMatchObject({ code: 'not_configured' }) })
test('the key is encrypted, kept from every answer, and never follows a new address', () => {
  const db = openDb(':memory:'), d = dir(), ai = new Ai(db, d); ai.save(set({ provider: 'openai', model: 'm', url: base(), key: 'sk-very-secret' }))
  const raw = (db.prepare("SELECT value FROM settings WHERE key='ai'").get() as any).value; expect(raw).not.toContain('very-secret'); expect(JSON.stringify([ai.settings(), ai.status()])).not.toMatch(/very-secret|v1\./); expect(ai.settings().saved?.hasKey).toBe(true)
  expect(statSync(join(d, 'secret.key')).mode & 0o777).toBe(0o600); expect(readFileSync(join(d, 'secret.key'), 'utf8').length).toBe(44)
  ai.save(set({ provider: 'openai', model: 'other', url: base() })); expect(ai.settings().saved?.hasKey).toBe(true)
  ai.save(set({ provider: 'openai', model: 'other', url: 'https://elsewhere.example/v1' })); expect(ai.settings().saved?.hasKey).toBe(false)
  expect(() => ai.save(set({ provider: 'anthropic', model: 'claude-opus-5-5' }))).toThrow('key')
})
test('Anthropic: image, structured output, refusal and a bad key', async () => {
  const ai = new Ai(openDb(':memory:'), dir(), { anthropicUrl: base() }); ai.save(set({ provider: 'anthropic', model: 'claude-opus-5-5', key: 'k1' })); expect(ai.status()).toMatchObject({ on: true, host: 'api.anthropic.com', local: false })
  const msg = (text: string, stop = 'end_turn') => ({ json: { id: 'x', type: 'message', role: 'assistant', model: 'claude-opus-5-5', content: text ? [{ type: 'text', text }] : [], stop_reason: stop, stop_details: null, usage: { input_tokens: 1, output_tokens: 1 } } })
  reply = () => msg('{"name":"Riz","kcal":130}'); expect(await ask(ai)).toEqual({ name: 'Riz', kcal: 130 })
  const b = seen[0]!.body; expect(seen[0]!.path).toMatch(/^\/v1\/messages/); expect(b.output_config.format.type).toBe('json_schema'); expect(b.output_config.effort).toBe('medium'); expect(b.fallbacks).toBe('default'); expect(b.messages[0].content[0].source).toEqual({ type: 'base64', media_type: 'image/jpeg', data: 'AAAA' }); expect(b).not.toHaveProperty('temperature')
  reply = () => msg('', 'refusal'); await expect(ask(ai)).rejects.toMatchObject({ code: 'refused' })
  reply = () => msg('{"name":', 'max_tokens'); await expect(ask(ai)).rejects.toMatchObject({ code: 'too_long' })
  reply = () => msg('{"name":"Riz","kcal":-4}'); await expect(ask(ai)).rejects.toMatchObject({ code: 'bad_answer' })
  reply = () => ({ status: 401, json: { type: 'error', error: { type: 'authentication_error', message: 'no' } } }); await expect(ask(ai)).rejects.toMatchObject({ code: 'key' })
  ai.save(set({ provider: 'anthropic', model: 'claude-haiku-4-5' })); reply = () => msg('{"name":"a","kcal":1}'); seen = []; await ask(ai); expect(seen[0]!.body.output_config).not.toHaveProperty('effort'); expect(seen[0]!.body).not.toHaveProperty('fallbacks')
})
test('a compatible server without response_format, and one second chance', async () => {
  const ai = new Ai(openDb(':memory:'), dir()); ai.save(set({ provider: 'openai', model: 'm', url: base() + '/v1/', key: 'k2' })); const chat = (content: string) => ({ json: { choices: [{ finish_reason: 'stop', message: { content } }] } })
  reply = s => s.body.response_format ? { status: 400, json: { error: {} } } : s.body.messages.length < 4 ? chat('Voici : {"name":"Riz"}') : chat('```json\n{"name":"Riz","kcal":130}\n```')
  expect(await ask(ai)).toEqual({ name: 'Riz', kcal: 130 }); expect(seen).toHaveLength(4); expect(seen[0]).toMatchObject({ path: '/v1/chat/completions', auth: 'Bearer k2' }); expect(seen[0]!.body.messages[1].content[0].image_url.url).toBe('data:image/jpeg;base64,AAAA')
  reply = () => ({ status: 429, json: {} }); await expect(ask(ai)).rejects.toMatchObject({ code: 'busy' })
})
test('Ollama: images apart, schema as format, thinking ignored', async () => {
  const ai = new Ai(openDb(':memory:'), dir()); ai.save(set({ provider: 'ollama', model: 'vision', url: base() })); expect(ai.status()).toMatchObject({ local: true })
  reply = s => s.path === '/api/tags' ? { json: { models: [{ name: 'vision:latest' }] } } : { json: { message: { content: '<think>{hm}</think>{"name":"Riz","kcal":130}' }, done_reason: 'stop' } }
  expect(await ask(ai)).toEqual({ name: 'Riz', kcal: 130 }); expect(seen[0]!.body.messages[1]).toMatchObject({ content: 'What is it?', images: ['AAAA'] }); expect(seen[0]!.body.format.type).toBe('object'); expect(await ai.models()).toEqual(['vision:latest'])
})
test('the local network is closed unless the server owner opens it, link-local always', async () => {
  const ai = new Ai(openDb(':memory:'), dir()); ai.save(set({ provider: 'ollama', model: 'm', url: base() })); config.aiLocal = false
  await expect(ask(ai)).rejects.toMatchObject({ code: 'address' }); expect(seen).toHaveLength(0)
  for (const url of ['http://192.168.1.4:11434', 'http://example.com', 'https://localhost/v1', 'https://10.0.0.1', 'ftp://x']) expect(() => ai.save(set({ provider: 'ollama', model: 'm', url }))).toThrow('address')
  await expect(safeJson('https://localhost:1/x')).rejects.toThrow('address')
  config.aiLocal = true; await expect(safeJson('http://169.254.169.254/latest', { local: true })).rejects.toThrow('address'); await expect(safeJson('http://1.1.1.1/', { local: true })).rejects.toThrow('address'); expect(isLan('::ffff:169.254.169.254')).toBe(false)
})
test('only the administrator sets it up; everyone sees where data goes', async () => {
  const db = openDb(':memory:'), s = buildApp(db, { setupCode: 'S1', ai: new Ai(db, dir()) }), call = async (path: string, token: string, method = 'GET', body?: unknown) => { const r = await s.app.request(`https://life.test${path}`, { method, headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' }, ...(body ? { body: JSON.stringify(body) } : {}) }); return { status: r.status, j: await r.json() as any } }
  const up = async (name: string, code: string) => (await (await s.app.request('https://life.test/api/auth/register', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name, password: 'long enough pass', code, device: 't' }) })).json() as any).token as string
  const a = await up('ada', 'S1'), b = await up('bob', (await call('/api/admin/invite', a, 'POST')).j.code)
  expect((await call('/api/admin/ai', b)).status).toBe(403); expect((await call('/api/admin/ai', b, 'PUT', {})).status).toBe(403)
  const put = await call('/api/admin/ai', a, 'PUT', { provider: 'openai', model: 'm', url: base(), key: 'sk-hidden' }); expect(put.status).toBe(200); expect(JSON.stringify(put.j)).not.toContain('hidden')
  expect((await call('/api/ai', b)).j).toEqual({ on: true, provider: 'openai', model: 'm', host: `127.0.0.1:${port}`, local: true })
  reply = () => ({ json: { choices: [{ message: { content: '{"ok":true}' } }] } }); expect((await call('/api/admin/ai/test', a, 'POST')).j).toEqual({ ok: true })
  await call('/api/admin/ai', a, 'DELETE'); expect((await call('/api/admin/ai/test', a, 'POST'))).toMatchObject({ status: 409, j: { error: 'ai_not_configured' } })
  const ai = new Ai(db, dir()); for (let i = 0; i < 40; i++) ai.allow('u'); expect(() => ai.allow('u')).toThrow('limit'); expect(() => ai.allow('v')).not.toThrow()
})
