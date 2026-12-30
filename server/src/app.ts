import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs'
import { rm, writeFile } from 'node:fs/promises'
import { extname, join, normalize } from 'node:path'
import { Readable } from 'node:stream'
import { generateAuthenticationOptions, generateRegistrationOptions, verifyAuthenticationResponse, verifyRegistrationResponse } from '@simplewebauthn/server'
import { Hono } from 'hono'
import { bodyLimit } from 'hono/body-limit'
import { HTTPException } from 'hono/http-exception'
import { z } from 'zod'
import { change, kindNames, newId, type Change } from '@openlife/shared/schema.ts'
import { Ai } from './ai.ts'
import { aiFood } from './ai-food.ts'
import { aiRoutes } from './ai-routes.ts'
import { coachRoutes } from './ai-coach.ts'
import { Auth, Limiter, cleanCode, checkPassword, clientIp, hashPassword, sameOrigin, secret, sha, shortCode, type Env } from './auth.ts'
import { config } from './config.ts'
import { type Db } from './db.ts'
import { View } from './access.ts'
import { byBarcode, catalogFile, searchOff } from './foods.ts'
import { FoodTables, tableRoutes } from './foodtables.ts'
import { readRecipe, safeGet } from './fetch.ts'
import { ingest } from './health.ts'
import { cleanMp4 } from './mp4.ts'
import { hevy } from './hevy.ts'
import { VERSION, handleMcp } from './mcp.ts'
import { MEDIA_MAX, MEDIA_QUOTA, mediaType } from './media.ts'
import { oauth } from './oauth.ts'
import { oidc } from './oidc.ts'
import { platform } from './platform.ts'
import { sharePage } from './share.ts'
import { Invalid, Store } from './store.ts'

const TYPES: Record<string, string> = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8', '.wasm': 'application/wasm' }
const password = z.string().min(10).max(200), name = z.string().trim().min(2).max(40).regex(/^[\p{L}\p{N} ._-]+$/u)
/** Address of the page inside the Android app. */
const APP_ORIGIN = 'https://localhost'

export function buildApp(db: Db, o: { setupCode?: string | undefined, vapid?: { publicKey: string } | undefined, ai?: Ai } = {}) {
  const app = new Hono<Env>(), auth = new Auth(db), store = new Store(db), need = auth.required, ai = o.ai ?? new Ai(db)
  const more = platform(auth, store), mine = more.mine, tables = new FoodTables(db)
  const logins = new Limiter(10, 15 * 60000), perName = new Limiter(20, 3600000), lookups = new Limiter(120, 60000)
  const read = async <T extends z.ZodType>(c: any, s: T): Promise<z.infer<T>> => { const p = s.safeParse(await c.req.json().catch(() => null)); if (!p.success) throw new HTTPException(400, { message: 'invalid' }); return p.data as z.infer<T> }

  app.onError((e, c) => {
    if (e instanceof HTTPException) return c.json({ error: e.message || 'error' }, e.status)
    if (e instanceof Invalid) return c.json({ error: 'invalid', detail: e.message }, 400)
    console.error(c.req.method, new URL(c.req.url).pathname, e)
    return c.json({ error: 'server' }, 500)
  })
  app.use(async (c, next) => {
    await next()
    c.header('X-Content-Type-Options', 'nosniff')
    if (!c.res.headers.has('Referrer-Policy')) c.header('Referrer-Policy', 'same-origin')
    if (!c.res.headers.has('Content-Security-Policy')) c.header('Content-Security-Policy', `default-src 'self'; img-src 'self' data: blob: https://images.openfoodfacts.org; style-src 'self' 'unsafe-inline'; script-src 'self' 'wasm-unsafe-eval'; connect-src 'self'; media-src 'self' blob:; worker-src 'self' blob:; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'`)
  })
  // The Android app calls from its own local page, with a bearer token and never with cookies.
  app.use('/api/*', async (c, next) => {
    if (c.req.header('origin') === APP_ORIGIN) {
      c.header('Access-Control-Allow-Origin', APP_ORIGIN); c.header('Vary', 'Origin')
      if (c.req.method === 'OPTIONS') { c.header('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE'); c.header('Access-Control-Allow-Headers', 'authorization,content-type'); c.header('Access-Control-Max-Age', '86400'); return c.body(null, 204) }
    }
    c.header('Cache-Control', 'no-store')
    await next()
  })
  app.use('/api/*', more.audit.watch)
  app.use('/api/*', async (c, next) => c.req.path === '/api/media' ? next() : bodyLimit({ maxSize: 12 * 1024 * 1024 })(c, next))

  app.get('/api/info', c => c.json({ app: 'openLife', version: VERSION, registration: auth.count() ? config.registration : 'setup', lookup: !config.offline, push: o.vapid?.publicKey ?? null, sso: config.oidc?.name ?? null }))
  app.get('/api/health', c => { db.prepare('SELECT 1').get(); return c.json({ ok: true }) })

  // Accounts. Browsers get a cookie; the app asks for a token by naming its device.
  const enter = (c: any, user: { id: string, name: string, admin: boolean | number }, device?: string) => {
    const me = { id: user.id, name: user.name, admin: !!user.admin }
    c.set('user', me)
    if (device) return c.json({ user: me, token: auth.issue(user.id, 'device', device) })
    auth.setCookie(c, auth.issue(user.id, 'web', (c.req.header('user-agent') ?? 'web').slice(0, 80)))
    return c.json({ user: me })
  }
  const device = z.string().trim().min(1).max(80).optional()
  const guard = (c: any, who?: string) => { if (!logins.ok(clientIp(c)) || (who && !perName.ok(who.toLowerCase()))) throw new HTTPException(429, { message: 'slow_down' }) }
  app.post('/api/auth/register', async c => {
    const b = await read(c, z.object({ name, password, code: z.string().max(40).optional(), device }))
    guard(c)
    const first = auth.count() === 0
    if (first) { if (!o.setupCode || cleanCode(b.code) !== cleanCode(o.setupCode)) return c.json({ error: 'setup_code' }, 403) }
    else if (config.registration === 'closed') return c.json({ error: 'closed' }, 403)
    if (auth.userByName(b.name)) return c.json({ error: 'name_taken' }, 409)
    const hash = await hashPassword(b.password)
    if (!first && config.registration === 'invite' && !auth.take('invite', cleanCode(b.code))) return c.json({ error: 'invite' }, 403)
    const u = { id: newId(), name: b.name, admin: first && auth.count() === 0 }
    db.prepare('INSERT INTO users(id,name,pass,admin,created) VALUES(?,?,?,?,?)').run(u.id, u.name, hash, u.admin ? 1 : 0, Date.now())
    return enter(c, u, b.device)
  })
  app.post('/api/auth/login', async c => {
    const b = await read(c, z.object({ name: z.string().max(40), password: z.string().max(200), device }))
    guard(c, b.name)
    const u = auth.userByName(b.name.trim())
    c.set('note', u?.name)
    return await checkPassword(b.password, u?.pass) && u ? enter(c, u, b.device) : c.json({ error: 'wrong' }, 401)
  })
  app.post('/api/auth/code', async c => {
    const b = await read(c, z.object({ code: z.string().max(40), device }))
    guard(c)
    const r = auth.take('pair', cleanCode(b.code)), u = r?.userId ? db.prepare('SELECT id,name,admin FROM users WHERE id=?').get(r.userId) as any : null
    return u ? enter(c, u, b.device) : c.json({ error: 'wrong' }, 401)
  })
  const rp = { id: new URL(config.publicUrl).hostname, name: 'openLife' }
  app.post('/api/auth/passkey/options', async c => {
    guard(c)
    const opt = await generateAuthenticationOptions({ rpID: rp.id, userVerification: 'preferred' })
    auth.code('pk-in', opt.challenge, 300000)
    return c.json(opt)
  })
  const challengeOf = (r: any) => { try { return JSON.parse(Buffer.from(r.response.clientDataJSON, 'base64url').toString()).challenge as string } catch { return '' } }
  app.post('/api/auth/passkey', async c => {
    const b = await read(c, z.object({ response: z.any() })), ch = challengeOf(b.response)
    const k = db.prepare('SELECT p.*,u.name,u.admin FROM passkeys p JOIN users u ON u.id=p.user_id WHERE p.id=?').get(String(b.response?.id ?? '')) as any
    if (!auth.take('pk-in', ch) || !k) return c.json({ error: 'wrong' }, 401)
    const v = await verifyAuthenticationResponse({ response: b.response, expectedChallenge: ch, expectedOrigin: config.publicUrl, expectedRPID: rp.id, requireUserVerification: false, credential: { id: k.id, publicKey: new Uint8Array(k.key), counter: k.counter } }).catch(() => null)
    if (!v?.verified) return c.json({ error: 'wrong' }, 401)
    db.prepare('UPDATE passkeys SET counter=? WHERE id=?').run(v.authenticationInfo.newCounter, k.id)
    return enter(c, { id: k.user_id, name: k.name, admin: k.admin })
  })
  app.post('/api/auth/logout', need, c => { auth.revoke(c.var.session.hash); auth.clearCookie(c); return c.json({ ok: true }) })

  app.get('/api/me', need, c => c.json({ user: c.var.user, coach: !!(db.prepare('SELECT coach FROM users WHERE id=?').get(c.var.user.id) as { coach: number }).coach, ...(c.var.grants ? { grants: c.var.grants } : {}) }))
  app.get('/api/devices', need, c => c.json({
    sessions: (db.prepare("SELECT hash,kind,label,created,used FROM sessions WHERE user_id=? AND expires>? AND kind<>'mcp' ORDER BY used DESC").all(c.var.user.id, Date.now()) as any[]).map(s => ({ id: s.hash.slice(0, 16), kind: s.kind === 'refresh' ? 'assistant' : s.kind, label: s.label, created: s.created, used: s.used, current: s.hash === c.var.session.hash })),
    passkeys: db.prepare('SELECT id,label,created FROM passkeys WHERE user_id=?').all(c.var.user.id),
  }))
  app.delete('/api/devices/:id', need, c => {
    const s = db.prepare('SELECT hash,client_id FROM sessions WHERE user_id=? AND substr(hash,1,16)=?').get(c.var.user.id, c.req.param('id')) as any
    if (s?.client_id) db.prepare('DELETE FROM sessions WHERE user_id=? AND client_id=?').run(c.var.user.id, s.client_id)
    else if (s) auth.revoke(s.hash)
    return c.json({ ok: true })
  })
  app.post('/api/devices/code', need, c => { const code = shortCode(); auth.code('pair', code, 600000, c.var.user.id); return c.json({ code, minutes: 10 }) })
  app.post('/api/passkeys/options', need, async c => {
    const have = db.prepare('SELECT id FROM passkeys WHERE user_id=?').all(c.var.user.id) as { id: string }[]
    const opt = await generateRegistrationOptions({ rpID: rp.id, rpName: rp.name, userName: c.var.user.name, userID: new TextEncoder().encode(c.var.user.id), excludeCredentials: have, authenticatorSelection: { residentKey: 'required', userVerification: 'preferred' } })
    auth.code('pk-new', opt.challenge, 300000, c.var.user.id)
    return c.json(opt)
  })
  app.post('/api/passkeys', need, async c => {
    const b = await read(c, z.object({ response: z.any(), label: z.string().max(60).optional() })), ch = challengeOf(b.response)
    if (auth.take('pk-new', ch)?.userId !== c.var.user.id) return c.json({ error: 'expired' }, 400)
    const v = await verifyRegistrationResponse({ response: b.response, expectedChallenge: ch, expectedOrigin: config.publicUrl, expectedRPID: rp.id, requireUserVerification: false }).catch(() => null)
    if (!v?.verified || !v.registrationInfo) return c.json({ error: 'refused' }, 400)
    const k = v.registrationInfo.credential
    db.prepare('INSERT INTO passkeys(id,user_id,key,counter,transports,label,created) VALUES(?,?,?,?,?,?,?)').run(k.id, c.var.user.id, k.publicKey, k.counter, JSON.stringify(k.transports ?? []), b.label || 'Passkey', Date.now())
    return c.json({ ok: true })
  })
  app.delete('/api/passkeys/:id', need, c => { db.prepare('DELETE FROM passkeys WHERE id=? AND user_id=?').run(c.req.param('id'), c.var.user.id); return c.json({ ok: true }) })
  app.post('/api/me/password', need, async c => {
    const b = await read(c, z.object({ old: z.string().max(200), password })); guard(c, c.var.user.name)
    // An account made through single sign-on has no password yet: a sign-in just before stands in for the old one.
    const had = auth.userByName(c.var.user.name)?.pass, fresh = (db.prepare('SELECT created FROM sessions WHERE hash=?').get(c.var.session.hash) as { created: number }).created > Date.now() - 15 * 60000
    if (!had && !fresh) return c.json({ error: 'sign_in_again' }, 401)
    if (had && !await checkPassword(b.old, had)) return c.json({ error: 'wrong' }, 401)
    db.prepare('UPDATE users SET pass=? WHERE id=?').run(await hashPassword(b.password), c.var.user.id)
    db.prepare("DELETE FROM sessions WHERE user_id=? AND hash<>? AND kind IN ('web','device')").run(c.var.user.id, c.var.session.hash)
    return c.json({ ok: true })
  })
  app.post('/api/me/delete', need, async c => {
    const b = await read(c, z.object({ password: z.string().max(200) })); guard(c, c.var.user.name)
    if (!await checkPassword(b.password, auth.userByName(c.var.user.name)?.pass)) return c.json({ error: 'wrong' }, 401)
    for (const m of db.prepare('SELECT id FROM media WHERE user_id=?').all(c.var.user.id) as { id: string }[]) await rm(join(config.dataDir, 'media', m.id), { force: true })
    db.prepare('DELETE FROM users WHERE id=?').run(c.var.user.id)
    auth.clearCookie(c)
    return c.json({ ok: true })
  })
  app.get('/api/admin', need, c => c.var.user.admin ? c.json({ users: db.prepare('SELECT u.id,u.name,u.admin,u.created,(SELECT max(used) FROM sessions s WHERE s.user_id=u.id) used,(SELECT count(*) FROM records r WHERE r.user_id=u.id AND r.deleted=0) records FROM users u ORDER BY u.created').all() }) : c.json({ error: 'admin' }, 403))
  app.post('/api/admin/invite', need, c => { if (!c.var.user.admin) return c.json({ error: 'admin' }, 403); const code = shortCode(10); auth.code('invite', code, 7 * 86400000, c.var.user.id); return c.json({ code, days: 7 }) })

  // Data
  app.post('/api/sync', need, async c => {
    const b = await read(c, z.object({ since: z.number().int().min(0), changes: z.array(change).max(2000) }))
    const store = mine(c), r = store.apply(c.var.user.id, b.changes as Change[])
    const sent = new Set(b.changes.map(x => `${x.kind}/${x.id}`)), next = store.since(c.var.user.id, b.since)
    const kept = new Set(r.kept.map(x => `${x.kind}/${x.id}`)), changes = next.changes.filter(x => !sent.has(`${x.kind}/${x.id}`))
    return c.json({ rev: next.rev, more: next.more, changes: [...changes.filter(x => !kept.has(`${x.kind}/${x.id}`)), ...r.kept], invalid: r.invalid })
  })
  app.post('/api/health/ingest', need, async c => c.json(ingest(mine(c), c.var.user.id, await c.req.json().catch(() => null))))
  app.get('/api/export', need, c => {
    const u = c.var.user.id, all = kindNames.flatMap(k => mine(c).list(u, k))
    c.header('Content-Disposition', `attachment; filename="openlife-${new Date().toISOString().slice(0, 10)}.json"`)
    return c.json({ app: 'openLife', version: 1, exportedAt: new Date().toISOString(), records: all })
  })

  app.post('/api/media', need, bodyLimit({ maxSize: MEDIA_MAX }), async c => {
    const b = Buffer.from(await c.req.arrayBuffer()), type = mediaType(b)
    if (!type) return c.json({ error: 'type' }, 415)
    const used = (db.prepare('SELECT coalesce(sum(size),0) n FROM media WHERE user_id=?').get(c.var.user.id) as { n: number }).n
    if (used + b.length > MEDIA_QUOTA) return c.json({ error: 'full' }, 413)
    const id = newId()
    await writeFile(join(config.dataDir, 'media', id), type === 'video/mp4' ? cleanMp4(b) : b, { mode: 0o600 })
    db.prepare('INSERT INTO media(id,user_id,type,size,created) VALUES(?,?,?,?,?)').run(id, c.var.user.id, type, b.length, Date.now())
    return c.json({ id, type })
  })
  const mediaOf = (id: string, user: string) => db.prepare('SELECT id,type,size FROM media WHERE id=? AND user_id=?').get(id, user) as { id: string, type: string, size: number } | undefined
  app.get('/api/media/:id', need, c => {
    const m = mediaOf(c.req.param('id'), c.var.user.id)
    if (!m) return c.json({ error: 'missing' }, 404)
    return new Response(Readable.toWeb(createReadStream(join(config.dataDir, 'media', m.id))) as any, { headers: { 'content-type': m.type, 'content-length': String(m.size), 'cache-control': 'private, max-age=31536000, immutable' } })
  })
  app.delete('/api/media/:id', need, async c => { const m = mediaOf(c.req.param('id'), c.var.user.id); if (m) { await rm(join(config.dataDir, 'media', m.id), { force: true }); db.prepare('DELETE FROM media WHERE id=?').run(m.id) } return c.json({ ok: true }) })

  app.get('/api/foods/search', need, async c => {
    const q = (c.req.query('q') ?? '').trim().slice(0, 100)
    if (q.length < 2) return c.json({ foods: [] })
    if (!lookups.ok(c.var.user.id)) return c.json({ error: 'slow_down' }, 429)
    try { return c.json({ foods: await searchOff(q, 20, c.req.query('country')) }) } catch { return c.json({ foods: [], error: 'unreachable' }) }
  })
  app.get('/api/foods/barcode/:code', need, async c => {
    const code = c.req.param('code')
    if (!/^\d{6,14}$/.test(code)) return c.json({ error: 'code' }, 400)
    // A product of the server's own tables comes first, and asks nobody.
    const own = tables.byBarcode(code, c.req.query('lang') === 'en' ? 'en' : 'fr'); if (own) return c.json({ food: own })
    if (!lookups.ok(c.var.user.id)) return c.json({ error: 'slow_down' }, 429)
    try { const food = await byBarcode(code); return food ? c.json({ food }) : c.json({ error: 'missing' }, 404) } catch { return c.json({ error: 'unreachable' }, 502) }
  })
  app.post('/api/push', need, async c => {
    const b = await read(c, z.object({ endpoint: z.url().startsWith('https://').max(1000), keys: z.object({ p256dh: z.string().max(200), auth: z.string().max(100) }) }))
    db.prepare('INSERT INTO push(endpoint,user_id,keys,created) VALUES(?,?,?,?) ON CONFLICT(endpoint) DO UPDATE SET user_id=excluded.user_id,keys=excluded.keys').run(b.endpoint, c.var.user.id, JSON.stringify(b.keys), Date.now())
    return c.json({ ok: true })
  })

  app.post('/api/recipe-import', need, async c => {
    const b = await read(c, z.object({ url: z.string().max(1000) }))
    if (!lookups.ok(c.var.user.id)) return c.json({ error: 'slow_down' }, 429)
    try { const r = readRecipe((await safeGet(b.url)).text); return r ? c.json({ recipe: r }) : c.json({ error: 'missing' }, 404) } catch { return c.json({ error: 'unreachable' }, 502) }
  })
  // Read-only link for a coach. The secret is in the address, so only its hash is kept.
  app.get('/api/shares', need, c => c.json({ shares: (db.prepare('SELECT hash,label,created,seen FROM shares WHERE user_id=? ORDER BY created').all(c.var.user.id) as any[]).map(x => ({ id: x.hash.slice(0, 16), label: x.label, created: x.created, seen: x.seen })) }))
  app.post('/api/shares', need, async c => { const b = await read(c, z.object({ label: z.string().trim().min(1).max(60) })), t = secret(24); db.prepare('INSERT INTO shares(hash,user_id,label,created) VALUES(?,?,?,?)').run(sha(`share:${t}`), c.var.user.id, b.label, Date.now()); return c.json({ url: `${config.publicUrl}/share/${t}` }) })
  app.delete('/api/shares/:id', need, c => { db.prepare('DELETE FROM shares WHERE user_id=? AND substr(hash,1,16)=?').run(c.var.user.id, c.req.param('id')); return c.json({ ok: true }) })
  app.get('/share/:token', c => {
    const r = db.prepare('SELECT s.hash,s.user_id,u.name FROM shares s JOIN users u ON u.id=s.user_id WHERE s.hash=?').get(sha(`share:${c.req.param('token')}`)) as any
    c.header('Cache-Control', 'no-store'); c.header('Referrer-Policy', 'no-referrer'); c.header('X-Robots-Tag', 'noindex'); c.header('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'")
    if (!r) return c.text('Lien expiré / Link expired', 404)
    db.prepare('UPDATE shares SET seen=? WHERE hash=?').run(Date.now(), r.hash)
    return c.html(sharePage(store, r.user_id, r.name))
  })
  // The Android app, when the person running the server put it in <data>/app.
  const apk = () => { try { const j = JSON.parse(readFileSync(join(config.dataDir, 'app', 'version.json'), 'utf8')); return { version: String(j.version), code: Number(j.code), size: statSync(join(config.dataDir, 'app', 'openLife.apk')).size } } catch { return null } }
  app.get('/api/app', c => c.json({ app: apk() }))
  app.get('/openLife.apk', c => { const a = apk(); if (!a) return c.text('Not found', 404); return new Response(Readable.toWeb(createReadStream(join(config.dataDir, 'app', 'openLife.apk'))) as any, { headers: { 'content-type': 'application/vnd.android.package-archive', 'content-length': String(a.size), 'content-disposition': `attachment; filename="openLife-${a.version}.apk"`, 'cache-control': 'no-store' } }) })

  app.route('/', aiRoutes(ai, need)); app.route('/', aiFood(ai, need)); app.route('/', hevy(need)); app.route('/', tableRoutes(tables, need)); coachRoutes(app, need, store, ai)

  // Assistants
  app.route('/', oauth(auth))
  app.route('/', oidc(auth, (c, u) => auth.setCookie(c, auth.issue(u.id, 'web', (c.req.header('user-agent') ?? 'web').slice(0, 80)))))
  app.route('/', more.app)
  app.all('/mcp', async c => {
    const origin = c.req.header('origin')
    if (origin && origin !== config.publicUrl && !/^https:\/\/([\w-]+\.)*(claude\.ai|claude\.com|chatgpt\.com|openai\.com)$/.test(origin)) return c.json({ error: 'origin' }, 403)
    const h = c.req.header('authorization'), s = h?.startsWith('Bearer ') ? auth.find(h.slice(7), ['mcp']) : null
    const t = !s && h?.startsWith('Bearer ') ? auth.findToken(h.slice(7)) : null
    if (t) return handleMcp(new View(store, t.grants), t.user.id, c.req.raw, t.grants, tables)
    if (!s) return c.json({ error: 'unauthorized' }, 401, { 'WWW-Authenticate': `Bearer resource_metadata="${config.publicUrl}/.well-known/oauth-protected-resource/mcp"` })
    return handleMcp(store, s.user.id, c.req.raw, undefined, tables)
  })

  app.all('/api/*', c => c.json({ error: 'missing' }, 404))
  app.get('/ciqual.json', c => { c.header('Cache-Control', 'public, max-age=86400'); return c.body(readFileSync(catalogFile), 200, { 'content-type': 'application/json' }) })
  app.get('*', c => {
    let rel = normalize(decodeURIComponent(c.req.path)).replace(/^[/\\]+/, '')
    let file = join(config.webDir, rel)
    if (!file.startsWith(config.webDir) || !rel || !existsSync(file) || !statSync(file).isFile()) {
      if (extname(rel) && rel !== 'index.html') return c.text('Not found', 404)
      rel = 'index.html'; file = join(config.webDir, rel)
      if (!existsSync(file)) return c.text('openLife', 200)
    }
    c.header('Cache-Control', rel.startsWith('assets/') ? 'public, max-age=31536000, immutable' : 'no-cache')
    return c.body(readFileSync(file), 200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' })
  })
  return { app, auth, store, ai, platform: more }
}
