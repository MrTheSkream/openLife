import { Hono, type Context } from 'hono'
import { bodyLimit } from 'hono/body-limit'
import { HTTPException } from 'hono/http-exception'
import { z } from 'zod'
import { CATEGORIES, canRead, canWrite, cleanGrants } from '@openlife/shared/access.ts'
import { isoIn } from '@openlife/shared/dates.ts'
import * as S from '@openlife/shared/schema.ts'
import { bodyOf, dayTotals, targetsOn } from '@openlife/shared/summary.ts'
import { plannedFor } from '@openlife/shared/training.ts'
import { View } from './access.ts'
import { Audit } from './audit.ts'
import { Limiter, clientIp, secret, sha, type Auth, type Env } from './auth.ts'
import { calendar } from './calendar.ts'
import { coaching, repliesOf } from './coach.ts'
import { config } from './config.ts'
import { whyNot } from './fetch.ts'
import { EVENTS, Hooks, happenings } from './hooks.ts'
import { Outbox } from './outbox.ts'
import { Services } from './services.ts'
import type { Store } from './store.ts'
import { Strava } from './strava.ts'
import { Backups } from './webdav.ts'

/** Everything that links openLife to the outside: programs, calendars, other services, coaches. */
export function platform(auth: Auth, store: Store) {
  const app = new Hono<Env>(), db = auth.db, need = auth.required, audit = new Audit(db), outbox = new Outbox(db), services = new Services(db), hooks = new Hooks(db, outbox), strava = new Strava(services, outbox, store), backups = new Backups(services, store)
  const tests = new Limiter(12, 10 * 60000), tries = new Limiter(20, 10 * 60000), feedHits = new Limiter(120, 60000)
  const stop = (status: 400 | 403 | 404 | 409 | 429 | 502, message: string): never => { throw new HTTPException(status, { message }) }
  const read = async <T extends z.ZodType>(c: Context, s: T): Promise<z.infer<T>> => { const p = s.safeParse(await c.req.json().catch(() => null)); if (!p.success) return stop(400, 'invalid'); return p.data as z.infer<T> }
  /** The records of whoever asks, seen through their token when it is a limited one. */
  const mine = (c: Context<Env>): Store => { const g = c.get('grants'); return g ? new View(store, g) : store }
  store.onChange = (user, list) => {
    const l = happenings(store, user, list); hooks.fire(user, l)
    for (const x of l) if (x.event === 'workout') strava.queue(user, x.ref, true)
    repliesOf(db, store, user, list)
  }

  // Records, one by one, for the person's own scripts.
  const kindOf = (c: Context) => { const k = c.req.param('kind') as S.Kind; return Object.hasOwn(S.KINDS, k) ? k : stop(404, 'kind') }
  const may = (c: Context<Env>, k: S.Kind, change = false) => { const g = c.get('grants'); if (g && !(change ? canWrite : canRead)(g, k)) stop(403, 'scope') }
  app.get('/api/records/:kind', need, c => { const k = kindOf(c), d = (x?: string) => x == null ? undefined : S.isoDate.safeParse(x).success ? x : stop(400, 'date'), n = Math.min(1000, Math.max(1, Number(c.req.query('limit') ?? 200) || 200)); may(c, k); return c.json({ records: mine(c).list(c.var.user.id, k, { from: d(c.req.query('from')), to: d(c.req.query('to')) }).slice(-n).map(r => ({ id: r.id, updatedAt: r.updatedAt, data: r.data })) }) })
  app.get('/api/records/:kind/:id', need, c => { const k = kindOf(c); may(c, k); const data = mine(c).get(c.var.user.id, k, c.req.param('id')); return data ? c.json({ id: c.req.param('id'), data }) : c.json({ error: 'missing' }, 404) })
  const write = async (c: Context<Env>, id: string) => { const k = kindOf(c); may(c, k, true); if (id.length > 80) stop(400, 'invalid'); const data = await c.req.json().catch(() => stop(400, 'invalid')); return c.json({ id, data: mine(c).put(c.var.user.id, k, id, data) }) }
  app.post('/api/records/:kind', need, c => write(c, S.newId()))
  app.put('/api/records/:kind/:id', need, c => write(c, c.req.param('id')))
  app.delete('/api/records/:kind/:id', need, c => { const k = kindOf(c); may(c, k, true); return mine(c).remove(c.var.user.id, k, c.req.param('id')) ? c.json({ ok: true }) : c.json({ error: 'missing' }, 404) })

  // Limited tokens
  app.get('/api/tokens', need, c => c.json({ tokens: (db.prepare('SELECT hash,label,grants,created,used,expires FROM api_tokens WHERE user_id=? ORDER BY created').all(c.var.user.id) as any[]).map(t => ({ id: t.hash.slice(0, 16), label: t.label, grants: cleanGrants(JSON.parse(t.grants)), created: t.created, used: t.used, expires: t.expires })) }))
  app.post('/api/tokens', need, async c => {
    const b = await read(c, z.object({ label: z.string().trim().min(1).max(60), grants: z.partialRecord(z.enum(CATEGORIES), z.enum(['read', 'write'])), days: z.number().int().min(1).max(3650).nullish() })), g = cleanGrants(b.grants)
    if (!Object.keys(g).length) stop(400, 'nothing'); if ((db.prepare('SELECT count(*) n FROM api_tokens WHERE user_id=?').get(c.var.user.id) as { n: number }).n >= 30) stop(409, 'full')
    c.set('note', b.label); return c.json({ token: auth.issueToken(c.var.user.id, b.label, g, b.days ?? null) })
  })
  app.delete('/api/tokens/:id', need, c => { db.prepare('DELETE FROM api_tokens WHERE user_id=? AND substr(hash,1,16)=?').run(c.var.user.id, c.req.param('id')); return c.json({ ok: true }) })

  // Webhooks
  const events = z.array(z.enum(EVENTS)).min(1).max(EVENTS.length)
  app.get('/api/hooks', need, c => c.json({ hooks: hooks.list(c.var.user.id), events: EVENTS }))
  app.post('/api/hooks', need, async c => {
    const b = await read(c, z.object({ url: z.string().trim().max(1000), label: z.string().trim().max(60).default(''), events })); if (hooks.count(c.var.user.id) >= 10) stop(409, 'full')
    try { const r = hooks.add(c.var.user.id, b.url, b.label, b.events); c.set('note', b.label); return c.json(r) } catch { return stop(400, 'address') }
  })
  app.put('/api/hooks/:id', need, async c => { const b = await read(c, z.object({ label: z.string().trim().min(1).max(60).optional(), events: events.optional(), enabled: z.boolean().optional() })); return hooks.change(c.var.user.id, c.req.param('id'), b) ? c.json({ ok: true }) : c.json({ error: 'missing' }, 404) })
  app.delete('/api/hooks/:id', need, c => { hooks.remove(c.var.user.id, c.req.param('id')); return c.json({ ok: true }) })
  app.post('/api/hooks/:id/test', need, async c => { if (!tests.ok(c.var.user.id)) stop(429, 'slow_down'); return c.json(await hooks.test(c.var.user.id, c.req.param('id'))) })
  app.post('/api/hooks/:id/retry', need, async c => { if (!tests.ok(c.var.user.id)) stop(429, 'slow_down'); outbox.retry(c.var.user.id, 'hook', c.req.param('id')); void outbox.run(); return c.json({ ok: true }) })

  // Calendar: a secret address that any calendar app can read
  app.get('/api/calendar', need, c => { const r = db.prepare('SELECT created,seen FROM feeds WHERE user_id=?').get(c.var.user.id) as { created: number, seen: number | null } | undefined; return c.json({ on: !!r, ...r }) })
  app.post('/api/calendar', need, c => { const t = secret(24); db.prepare('INSERT INTO feeds(user_id,hash,created) VALUES(?,?,?) ON CONFLICT(user_id) DO UPDATE SET hash=excluded.hash,created=excluded.created,seen=NULL').run(c.var.user.id, sha(`feed:${t}`), Date.now()); return c.json({ url: `${config.publicUrl}/calendar/${t}.ics` }) })
  app.delete('/api/calendar', need, c => { db.prepare('DELETE FROM feeds WHERE user_id=?').run(c.var.user.id); return c.json({ ok: true }) })
  app.get('/calendar/:file', c => {
    c.header('Cache-Control', 'no-store'); c.header('X-Robots-Tag', 'noindex'); c.header('Referrer-Policy', 'no-referrer')
    if (!feedHits.ok(clientIp(c))) return c.text('Slow down', 429)
    const h = sha(`feed:${c.req.param('file').replace(/\.ics$/, '')}`), r = db.prepare('SELECT user_id FROM feeds WHERE hash=?').get(h) as { user_id: string } | undefined; if (!r) return c.text('Not found', 404)
    db.prepare('UPDATE feeds SET seen=? WHERE hash=?').run(Date.now(), h)
    return c.body(calendar(store, r.user_id), 200, { 'content-type': 'text/calendar; charset=utf-8', 'content-disposition': 'inline; filename="openlife.ics"' })
  })

  /** One word for the Settings page when something that runs by itself stopped working. */
  app.get('/api/services', need, c => { const u = c.var.user.id, b = backups.status(u); return c.json({ error: (b.sealed ? 'sealed' : b.error) ?? hooks.list(u).find(h => h.enabled && h.error)?.error ?? strava.status(u).error ?? null }) })

  // Backup on a WebDAV folder
  const wrong = (e: unknown): never => { const m = (e as Error).message; return stop(m === 'address' || m === 'password' || m === 'missing' ? 400 : 502, ['password', 'sealed', 'missing', 'unreadable', 'busy'].includes(m) ? m : whyNot(e)) }
  const slow = (c: Context<Env>) => { if (!tries.ok(c.var.user.id)) stop(429, 'slow_down') }
  app.get('/api/backup', need, c => c.json(backups.status(c.var.user.id)))
  app.put('/api/backup', need, async c => { slow(c); const b = await read(c, z.object({ url: z.string().trim().min(1).max(1000), user: z.string().max(200), pass: z.string().max(500).optional() })); try { await backups.configure(c.var.user.id, b) } catch (e) { wrong(e) } c.set('note', new URL(b.url).host); return c.json(await backups.run(c.var.user.id)) })
  app.delete('/api/backup', need, c => { backups.stop(c.var.user.id); return c.json({ ok: true }) })
  app.post('/api/backup/run', need, async c => { slow(c); return c.json(await backups.run(c.var.user.id)) })
  app.get('/api/backup/files', need, async c => { slow(c); try { return c.json({ files: await backups.files(c.var.user.id) }) } catch (e) { return wrong(e) } })
  app.post('/api/backup/restore', need, async c => { slow(c); const b = await read(c, z.object({ file: z.string().max(80), apply: z.boolean().default(false) })); if (b.apply) c.set('note', b.file); try { return c.json(await backups.restore(c.var.user.id, b.file, b.apply)) } catch (e) { return wrong(e) } })

  // Strava, with the person's own Strava app
  app.get('/api/strava', need, c => c.json(strava.status(c.var.user.id)))
  app.put('/api/strava', need, async c => {
    const b = await read(c, z.object({ clientId: z.string().trim().regex(/^\d{1,20}$/).optional(), clientSecret: z.string().trim().min(10).max(200).optional(), auto: z.boolean().optional() }))
    if (b.clientId && b.clientSecret) strava.configure(c.var.user.id, b.clientId, b.clientSecret); else if (b.clientId || b.clientSecret) stop(400, 'invalid')
    if (b.auto != null) strava.auto(c.var.user.id, b.auto); return c.json({ ok: true })
  })
  app.post('/api/strava/connect', need, async c => { slow(c); const b = await read(c, z.object({ app: z.boolean().default(false) })), state = secret(24), url = strava.authorize(c.var.user.id, state); if (!url) stop(400, 'missing'); auth.code('strava', state, 600000, c.var.user.id, { app: b.app }); return c.json({ url }) })
  app.get('/api/strava/callback', async c => {
    const r = auth.take('strava', c.req.query('state') ?? ''), me = auth.fromCookie(c), done = (x: string) => r?.data.app && !me ? c.text(x === 'ok' ? 'openLife : c’est connecté, reviens dans l’app. / Connected, go back to the app.' : 'openLife : la connexion a échoué, recommence depuis l’app. / That failed, start again from the app.') : c.redirect(`/?strava=${x}#/services`, 302)
    // In a browser, the account that comes back must be the one that asked.
    if (!r?.userId || (r.data.app ? me && me.user.id !== r.userId : me?.user.id !== r.userId)) return done('expired')
    if (!c.req.query('code') || !(c.req.query('scope') ?? '').split(',').includes('activity:write')) return done('refused')
    try { await strava.finish(r.userId, c.req.query('code')!) } catch (e) { console.error('strava', whyNot(e)); return done('failed') }
    c.set('user', { id: r.userId, name: (db.prepare('SELECT name FROM users WHERE id=?').get(r.userId) as { name: string }).name, admin: false }); return done('ok')
  })
  app.post('/api/strava/upload', need, async c => { const b = await read(c, z.object({ workoutId: z.string().max(80) })); if (!store.get(c.var.user.id, 'workout', b.workoutId)) stop(404, 'missing'); if (!strava.queue(c.var.user.id, b.workoutId, false)) stop(400, 'reconnect'); outbox.retry(c.var.user.id, 'strava', ''); void outbox.run(); return c.json({ ok: true }) })
  app.delete('/api/strava', need, async c => { await strava.disconnect(c.var.user.id); return c.json({ ok: true }) })

  /** The few numbers of the phone's widget, and what is new for its hourly check. */
  app.get('/api/glance', need, c => {
    const u = c.var.user.id, profile = S.profile.parse(store.get(u, 'profile', 'me') ?? {}), today = isoIn(new Date(), profile.timeZone ?? 'UTC', profile.dayStartH), workouts = store.list(u, 'workout'), plan = store.get(u, 'plan', 'me')
    const s = { profile, plan, today, diary: store.list(u, 'diary'), weights: store.list(u, 'weight'), workouts }, t = targetsOn(s, bodyOf(s), today), eat = dayTotals(s.diary.filter(d => d.data.date === today).map(d => d.data)).eaten, done = workouts.filter(w => w.data.date === today && !w.data.active).map(w => w.data.name)
    const next = plannedFor(plan, today, workouts.map(w => w.data)).ids.filter(id => !workouts.some(w => w.data.date === today && w.data.routineId === id)).map(id => store.get(u, 'routine', id)?.name).filter(Boolean)
    return c.json({ date: today, kcal: Math.round(eat.energy ?? 0), kcalTarget: t?.kcal ?? 0, protein: Math.round(eat.protein ?? 0), proteinTarget: t?.protein ?? 0, steps: store.get(u, 'health', today)?.steps ?? 0, stepsTarget: profile.stepsGoal, workout: next[0] ?? done[0] ?? '', workoutDone: !next.length && done.length > 0, energyUnit: profile.energyUnit, notices: store.list(u, 'notice').filter(n => !n.data.seen).slice(-5).map(n => ({ id: n.id, ...n.data })) })
  })

  // The administrator's log
  app.get('/api/admin/log', need, c => { if (!c.var.user.admin) stop(403, 'admin'); return c.json({ log: audit.list(Number(c.req.query('before')) || Number.MAX_SAFE_INTEGER) }) })
  app.use('/api/admin/clubs', bodyLimit({ maxSize: 100000 }))
  app.route('/', coaching(auth, store))

  /** Once a minute: what is waiting to be sent, and the backups of the night. */
  const tick = async (now = Date.now()) => { audit.clean(now); await outbox.run(now); await backups.tick(now) }
  const start = () => { outbox.live = true; void tick().catch(e => console.error('tick', e)); return setInterval(() => void tick().catch(e => console.error('tick', e)), 60000).unref() }
  return { app, audit, outbox, hooks, strava, backups, mine, tick, start }
}
