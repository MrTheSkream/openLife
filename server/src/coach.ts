import { createReadStream } from 'node:fs'
import { join } from 'node:path'
import { Readable } from 'node:stream'
import { Hono, type Context } from 'hono'
import { HTTPException } from 'hono/http-exception'
import { z } from 'zod'
import { CATEGORIES, CATEGORY_OF, COACH_FIELDS, COACH_MAY_CHANGE, canRead, canWrite, cleanGrants, mergeGrants, type Grants } from '@openlife/shared/access.ts'
import { addDays, isoIn } from '@openlife/shared/dates.ts'
import * as S from '@openlife/shared/schema.ts'
import { weekPlanOn } from '@openlife/shared/training.ts'
import { View } from './access.ts'
import { Limiter, cleanCode, clientIp, sha, shortCode, type Auth, type Env } from './auth.ts'
import { config } from './config.ts'
import type { Db } from './db.ts'
import { pushTo } from './push.ts'
import type { Store } from './store.ts'
import { say } from './text.ts'

type Link = { id: string, member_id: string, coach_id: string | null, club_id: string | null, grants: string, created: number }
type Notice = S.DataOf<'notice'>
const nameOf = (db: Db, id: string) => (db.prepare('SELECT name FROM users WHERE id=?').get(id) as { name: string } | undefined)?.name ?? '?'
/** A coach may change food, training and targets. The rest of what a member shares can only be read. */
const forCoach = (x: unknown): Grants => { const g = cleanGrants(x); for (const c of CATEGORIES) if (g[c] === 'write' && !COACH_MAY_CHANGE.includes(c)) g[c] = 'read'; return g }

/** Tells somebody that another person did something: in the app, and on the devices that allowed it. */
export function tell(db: Db, store: Store, user: string, n: Omit<Notice, 'at'>) {
  store.put(user, 'notice', S.newId(), { ...n, at: new Date().toISOString() })
  for (const old of store.list(user, 'notice').slice(0, -200)) store.remove(user, 'notice', old.id)
  const lang = store.get(user, 'profile', 'me')?.lang
  const body = n.type === 'assigned' ? say(lang, '{0} t’a envoyé la séance {1}', '{0} sent you the workout {1}', n.by, n.what) : n.type === 'comment' ? say(lang, '{0} a commenté {1}', '{0} commented on {1}', n.by, n.what) : n.type === 'reply' ? say(lang, '{0} a répondu sur {1}', '{0} replied on {1}', n.by, n.what)
    : n.type === 'changed' ? say(lang, '{0} a modifié : {1}', '{0} changed: {1}', n.by, n.what) : n.type === 'joined' ? say(lang, '{0} partage maintenant avec toi', '{0} now shares with you', n.by) : say(lang, '{0} ne partage plus avec toi', '{0} no longer shares with you', n.by)
  pushTo(db, user, { body, tag: `notice-${n.type}`, url: `/#${n.url}` })
}

/** The rights of one coach over one member, read from the database at every request: a change counts at once. */
export function rightsOver(db: Db, coach: string, member: string): Grants | null {
  if (!(db.prepare('SELECT coach FROM users WHERE id=?').get(coach) as { coach: number } | undefined)?.coach) return null
  const l = db.prepare('SELECT grants FROM links WHERE member_id=? AND (coach_id=? OR club_id IN (SELECT club_id FROM club_staff WHERE user_id=?))').all(member, coach, coach) as { grants: string }[]
  return l.length ? mergeGrants(l.map(x => forCoach(JSON.parse(x.grants)))) : null
}
/** Everybody who can see this member today. */
const coachesOf = (db: Db, member: string) => (db.prepare('SELECT DISTINCT u.id FROM users u JOIN links l ON l.member_id=? AND (l.coach_id=u.id OR l.club_id IN (SELECT club_id FROM club_staff s WHERE s.user_id=u.id)) WHERE u.coach=1').all(member) as { id: string }[]).map(x => x.id)
/** A member answered under a workout: the coaches already talking there are told. */
export function repliesOf(db: Db, store: Store, user: string, list: { kind: S.Kind, was: string | null, now: string | null }[]) {
  for (const w of list) {
    if (w.kind !== 'comment' || w.was || !w.now) continue
    const c = JSON.parse(w.now) as S.DataOf<'comment'>; if (c.by !== user || Math.abs(Date.now() - Date.parse(c.at)) > 86400000) continue
    const talking = new Set(store.list(user, 'comment').filter(x => x.data.workoutId === c.workoutId).map(x => x.data.by)), what = store.get(user, 'workout', c.workoutId)?.name ?? ''
    for (const id of coachesOf(db, user)) if (talking.has(id) && rightsOver(db, id, user)?.train) tell(db, store, id, { type: 'reply', by: nameOf(db, user), what, url: `/member/${user}/workout/${c.workoutId}` })
  }
}

export function coaching(auth: Auth, store: Store) {
  const app = new Hono<Env>(), db = auth.db, need = auth.required, guess = new Limiter(12, 15 * 60000), writes = new Limiter(120, 60000)
  const stop = (status: 400 | 403 | 404 | 409 | 429, message: string): never => { throw new HTTPException(status, { message }) }
  const read = async <T extends z.ZodType>(c: Context, s: T): Promise<z.infer<T>> => { const p = s.safeParse(await c.req.json().catch(() => null)); if (!p.success) return stop(400, 'invalid'); return p.data as z.infer<T> }
  const admin = (c: Context<Env>) => { if (!c.var.user.admin) stop(403, 'admin') }
  const isCoach = (id: string) => !!(db.prepare('SELECT coach FROM users WHERE id=?').get(id) as { coach: number } | undefined)?.coach
  const coachOnly = (c: Context<Env>) => { if (!isCoach(c.var.user.id)) stop(403, 'coach') }
  const grants = z.partialRecord(z.enum(CATEGORIES), z.enum(['read', 'write']))

  // Roles and gyms, given by the administrator.
  app.get('/api/admin/clubs', need, c => { admin(c); return c.json({ clubs: (db.prepare('SELECT id,name FROM clubs ORDER BY name').all() as { id: string, name: string }[]).map(x => ({ ...x, staff: (db.prepare('SELECT user_id FROM club_staff WHERE club_id=?').all(x.id) as { user_id: string }[]).map(s => s.user_id), members: (db.prepare('SELECT count(*) n FROM links WHERE club_id=?').get(x.id) as { n: number }).n })), coaches: db.prepare('SELECT id FROM users WHERE coach=1').all().map(x => (x as { id: string }).id) }) })
  app.put('/api/admin/users/:id', need, async c => {
    admin(c); const b = await read(c, z.object({ coach: z.boolean() })), id = c.req.param('id'); if (!db.prepare('SELECT 1 FROM users WHERE id=?').get(id)) stop(404, 'missing')
    c.set('note', `${nameOf(db, id)}: ${b.coach ? '+' : '−'} coach`)
    db.prepare('UPDATE users SET coach=? WHERE id=?').run(+b.coach, id)
    if (!b.coach) {
      // Links are not kept in case the role comes back: members would share again without having said yes.
      for (const l of db.prepare('SELECT member_id FROM links WHERE coach_id=?').all(id) as Link[]) tell(db, store, l.member_id, { type: 'left', by: nameOf(db, id), what: '', url: '/sharing' })
      db.prepare('DELETE FROM links WHERE coach_id=?').run(id); db.prepare('DELETE FROM club_staff WHERE user_id=?').run(id); db.prepare("DELETE FROM codes WHERE kind='link' AND user_id=?").run(id)
    }
    return c.json({ ok: true })
  })
  const clubBody = z.object({ name: z.string().trim().min(2).max(60), staff: z.array(z.string().max(80)).max(200) })
  const setClub = (id: string, b: z.infer<typeof clubBody>) => { const staff = [...new Set(b.staff)]; if (!staff.every(isCoach)) stop(400, 'coach'); db.prepare('INSERT INTO clubs(id,name,created) VALUES(?,?,?) ON CONFLICT(id) DO UPDATE SET name=excluded.name').run(id, b.name, Date.now()); db.prepare('DELETE FROM club_staff WHERE club_id=?').run(id); for (const s of staff) db.prepare('INSERT INTO club_staff(club_id,user_id) VALUES(?,?)').run(id, s) }
  app.post('/api/admin/clubs', need, async c => { admin(c); const b = await read(c, clubBody), id = S.newId(); c.set('note', b.name); setClub(id, b); return c.json({ id }) })
  app.put('/api/admin/clubs/:id', need, async c => { admin(c); const b = await read(c, clubBody), id = c.req.param('id'); if (!db.prepare('SELECT 1 FROM clubs WHERE id=?').get(id)) stop(404, 'missing'); c.set('note', b.name); setClub(id, b); return c.json({ ok: true }) })
  app.delete('/api/admin/clubs/:id', need, c => { admin(c); const r = db.prepare('SELECT name FROM clubs WHERE id=?').get(c.req.param('id')) as { name: string } | undefined; c.set('note', r?.name); db.prepare('DELETE FROM clubs WHERE id=?').run(c.req.param('id')); return c.json({ ok: true }) })

  // The member's side: who sees what, changed or stopped at any time.
  /** Who a code belongs to. The coach must still be one, and still work in that gym. */
  const peek = (code: string) => {
    const r = db.prepare("SELECT user_id,data,expires FROM codes WHERE hash=? AND kind='link'").get(sha(`link:${cleanCode(code)}`)) as { user_id: string, data: string | null, expires: number } | undefined
    if (!r || r.expires < Date.now() || !isCoach(r.user_id)) return null
    const club = r.data ? (JSON.parse(r.data) as { club: string | null }).club : null; if (!club) return { coach: r.user_id, club: null, name: nameOf(db, r.user_id) }
    const x = db.prepare('SELECT c.name FROM clubs c JOIN club_staff s ON s.club_id=c.id AND s.user_id=? WHERE c.id=?').get(r.user_id, club) as { name: string } | undefined
    return x ? { coach: r.user_id, club, name: x.name } : null
  }
  const tryCode = (c: Context<Env>, code: string) => { if (!guess.ok(c.var.user.id) || !guess.ok(clientIp(c))) stop(429, 'slow_down'); const p = peek(code) ?? stop(404, 'wrong'); if (p.coach === c.var.user.id) stop(400, 'yourself'); return p }
  app.get('/api/links', need, c => c.json({ links: (db.prepare('SELECT * FROM links WHERE member_id=? ORDER BY created').all(c.var.user.id) as Link[]).map(l => ({
    id: l.id, created: l.created, grants: forCoach(JSON.parse(l.grants)), kind: l.club_id ? 'club' : 'coach', name: l.club_id ? (db.prepare('SELECT name FROM clubs WHERE id=?').get(l.club_id) as { name: string }).name : nameOf(db, l.coach_id!), avatar: l.coach_id ? store.get(l.coach_id, 'avatar', 'me')?.image ?? null : null,
    people: l.club_id ? (db.prepare('SELECT u.name FROM club_staff s JOIN users u ON u.id=s.user_id WHERE s.club_id=? AND u.coach=1 ORDER BY u.name').all(l.club_id) as { name: string }[]).map(x => x.name) : null,
  })) }))
  app.post('/api/links/preview', need, async c => { const b = await read(c, z.object({ code: z.string().max(40) })), p = tryCode(c, b.code); return c.json({ kind: p.club ? 'club' : 'coach', name: p.name, by: nameOf(db, p.coach) }) })
  app.post('/api/links', need, async c => {
    const b = await read(c, z.object({ code: z.string().max(40), grants })), p = tryCode(c, b.code), me = c.var.user, g = forCoach(b.grants)
    if (!Object.keys(g).length) stop(400, 'nothing')
    if (!auth.take('link', cleanCode(b.code))) stop(404, 'wrong')
    c.set('note', p.name)
    db.prepare(`DELETE FROM links WHERE member_id=? AND ${p.club ? 'club_id' : 'coach_id'}=?`).run(me.id, p.club ?? p.coach)
    db.prepare('INSERT INTO links(id,member_id,coach_id,club_id,grants,created) VALUES(?,?,?,?,?,?)').run(S.newId(), me.id, p.club ? null : p.coach, p.club, JSON.stringify(g), Date.now())
    tell(db, store, p.coach, { type: 'joined', by: me.name, what: '', url: `/member/${me.id}` })
    return c.json({ ok: true, name: p.name })
  })
  const mine = (c: Context<Env>) => (db.prepare('SELECT * FROM links WHERE id=? AND member_id=?').get(c.req.param('id')!, c.var.user.id) as Link | undefined) ?? stop(404, 'missing')
  app.put('/api/links/:id', need, async c => { const l = mine(c), b = await read(c, z.object({ grants })); db.prepare('UPDATE links SET grants=? WHERE id=?').run(JSON.stringify(forCoach(b.grants)), l.id); return c.json({ ok: true }) })
  app.delete('/api/links/:id', need, c => { const l = mine(c); db.prepare('DELETE FROM links WHERE id=?').run(l.id); if (l.coach_id) tell(db, store, l.coach_id, { type: 'left', by: c.var.user.name, what: '', url: '/members' }); return c.json({ ok: true }) })

  // The coach's side. Every route asks again what this coach may do with this member, right now.
  app.get('/api/coach', need, c => { const id = c.var.user.id; return c.json({ coach: isCoach(id), clubs: isCoach(id) ? db.prepare('SELECT c.id,c.name FROM clubs c JOIN club_staff s ON s.club_id=c.id WHERE s.user_id=? ORDER BY c.name').all(id) : [] }) })
  app.post('/api/coach/code', need, async c => {
    coachOnly(c); const b = await read(c, z.object({ club: z.string().max(80).nullish() }))
    if (b.club && !db.prepare('SELECT 1 FROM club_staff WHERE club_id=? AND user_id=?').get(b.club, c.var.user.id)) stop(403, 'club')
    const code = shortCode(10); auth.code('link', code, 7 * 86400000, c.var.user.id, { club: b.club ?? null }); return c.json({ code, days: 7 })
  })
  const enter = (c: Context<Env>) => {
    coachOnly(c); const id = c.req.param('id')!, g = rightsOver(db, c.var.user.id, id); if (!g) stop(404, 'missing')
    if (c.req.method !== 'GET' && !writes.ok(c.var.user.id)) stop(429, 'slow_down')
    c.set('note', nameOf(db, id)); return { id, g: g!, view: new View(store, g!), today: isoIn(new Date(), store.get(id, 'profile', 'me')?.timeZone ?? 'UTC') }
  }
  app.get('/api/coach/members', need, c => {
    coachOnly(c)
    const ids = db.prepare('SELECT DISTINCT member_id FROM links WHERE coach_id=? OR club_id IN (SELECT club_id FROM club_staff WHERE user_id=?)').all(c.var.user.id, c.var.user.id) as { member_id: string }[]
    return c.json({ members: ids.flatMap(({ member_id: id }) => { const g = rightsOver(db, c.var.user.id, id); if (!g) return []; const v = new View(store, g); return [{ id, name: nameOf(db, id), avatar: store.get(id, 'avatar', 'me')?.image ?? null, grants: g, lastWorkout: v.list(id, 'workout').filter(w => !w.data.active).at(-1)?.data.date ?? null, clubs: (db.prepare('SELECT c.name FROM links l JOIN clubs c ON c.id=l.club_id JOIN club_staff s ON s.club_id=c.id AND s.user_id=? WHERE l.member_id=?').all(c.var.user.id, id) as { name: string }[]).map(x => x.name) }] }).sort((a, b) => a.name.localeCompare(b.name)) })
  })
  /** Three months of what is shared, in the same form as the person's own records. */
  app.get('/api/coach/members/:id', need, c => {
    const { id, g, view, today } = enter(c), from = addDays(today, -90), dated = new Set<S.Kind>(['diary', 'water', 'intake', 'workout', 'health', 'dayNote', 'photo', 'checkin'])
    return c.json({ id, name: nameOf(db, id), avatar: store.get(id, 'avatar', 'me')?.image ?? null, grants: g, today, profile: S.profile.parse(view.get(id, 'profile', 'me') ?? {}), records: S.kindNames.filter(k => canRead(g, k) && k !== 'profile' && k !== 'avatar').flatMap(k => view.list(id, k, dated.has(k) ? { from } : {})) })
  })
  const own = (kind: S.Kind) => ['routine', 'plan', 'exercise', 'recipe', 'food', 'diary', 'profile'].includes(kind)
  app.put('/api/coach/members/:id/records/:kind/:rid', need, async c => {
    const { id, g, view } = enter(c), kind = c.req.param('kind') as S.Kind, rid = c.req.param('rid')
    if (!own(kind) || !canWrite(g, kind)) stop(403, 'scope')
    if (rid.length > 80 || ((kind === 'plan' || kind === 'profile') && rid !== 'me')) stop(400, 'invalid')
    let data = (await read(c, z.object({ data: z.record(z.string(), z.unknown()) }))).data
    const old = view.get(id, kind, rid) as Record<string, unknown> | undefined
    if (kind === 'profile') { const bad = Object.keys(data).filter(k => !(COACH_FIELDS as readonly string[]).includes(k)); if (bad.length) stop(403, 'scope'); const next = { ...old, ...data } as Record<string, unknown>; for (const k of Object.keys(data)) if (data[k] === null) delete next[k]; data = next }
    // Food can be planned for a member; what the member ate is theirs to write.
    if (kind === 'diary' && (data.planned !== true || (old && old.planned !== true))) stop(403, 'scope')
    if (kind === 'routine') data = { ...data, from: c.var.user.name }
    const kept = view.put(id, kind, rid, data)
    if (kind !== 'exercise') tell(db, store, id, { type: 'changed', by: c.var.user.name, what: String(kind === 'plan' ? say(store.get(id, 'profile', 'me')?.lang, 'Planning', 'Plan') : kind === 'profile' ? say(store.get(id, 'profile', 'me')?.lang, 'Objectifs', 'Goals') : (kept as { name?: string }).name ?? '').slice(0, 200), url: kind === 'plan' ? '/plan' : kind === 'profile' ? '/goals' : kind === 'routine' ? `/routine/${rid}` : kind === 'recipe' ? `/recipe/${rid}` : '/food' })
    return c.json({ data: kept })
  })
  app.delete('/api/coach/members/:id/records/:kind/:rid', need, c => {
    const { id, g, view } = enter(c), kind = c.req.param('kind') as S.Kind, rid = c.req.param('rid')
    if (!['routine', 'recipe', 'food', 'diary'].includes(kind) || !canWrite(g, kind)) stop(403, 'scope')
    const old = view.get(id, kind, rid) as { name?: string, planned?: boolean } | undefined; if (!old) stop(404, 'missing')
    if (kind === 'diary' && !old!.planned) stop(403, 'scope')
    view.remove(id, kind, rid); tell(db, store, id, { type: 'changed', by: c.var.user.name, what: old!.name ?? '', url: CATEGORY_OF[kind] === 'train' ? '/train' : '/food' }); return c.json({ ok: true })
  })
  /** A workout sent to a member, on a date if one is given. The coach's own exercises come with it. */
  app.post('/api/coach/members/:id/assign', need, async c => {
    const { id, g, view, today } = enter(c); if (!canWrite(g, 'routine')) stop(403, 'scope')
    const b = await read(c, z.object({ routine: S.routine, date: S.isoDate.optional() })); if (b.date && (b.date < today || b.date > addDays(today, 366))) stop(400, 'date')
    const wanted = new Set(b.routine.items.flatMap(i => [i.exerciseId, ...(i.backupId ? [i.backupId] : [])]))
    for (const x of store.list(c.var.user.id, 'exercise')) if (wanted.has(x.id) && !view.get(id, 'exercise', x.id)) { const { mediaId: _, ...data } = x.data; view.put(id, 'exercise', x.id, data) }
    const rid = S.newId(); view.put(id, 'routine', rid, { ...b.routine, from: c.var.user.name })
    if (b.date) { const plan = S.plan.parse(view.get(id, 'plan', 'me') ?? { mode: 'week' }), day = plan.overrides[b.date] ?? (plan.mode === 'week' ? weekPlanOn(plan, b.date)[String(new Date(`${b.date}T12:00:00Z`).getUTCDay()) as '0'] ?? [] : []); view.put(id, 'plan', 'me', { ...plan, overrides: { ...plan.overrides, [b.date]: [...day, rid].slice(-5) } }) }
    tell(db, store, id, { type: 'assigned', by: c.var.user.name, what: b.routine.name, url: `/routine/${rid}` })
    return c.json({ id: rid })
  })
  app.post('/api/coach/members/:id/comments', need, async c => {
    const { id, view } = enter(c), b = await read(c, z.object({ workoutId: z.string().max(80), text: z.string().trim().min(1).max(2000) })), w = view.get(id, 'workout', b.workoutId) ?? stop(404, 'missing'), cid = S.newId()
    // Reading a workout is enough to comment on it, so this one write does not go through the view.
    store.put(id, 'comment', cid, { workoutId: b.workoutId, by: c.var.user.id, byName: c.var.user.name, text: b.text, at: new Date().toISOString(), coach: true })
    tell(db, store, id, { type: 'comment', by: c.var.user.name, what: w.name, url: `/workout/${b.workoutId}` })
    return c.json({ id: cid })
  })
  app.delete('/api/coach/members/:id/comments/:cid', need, c => { const { id, view } = enter(c), x = view.get(id, 'comment', c.req.param('cid')); if (!x || x.by !== c.var.user.id) stop(404, 'missing'); store.remove(id, 'comment', c.req.param('cid')); return c.json({ ok: true }) })
  /** Only a photo that a shared record points to. */
  app.get('/api/coach/members/:id/media/:mid', need, c => {
    const { id, view } = enter(c), mid = c.req.param('mid')
    if (!view.list(id, 'photo').some(p => p.data.mediaId === mid) && !view.list(id, 'exercise').some(e => e.data.mediaId === mid)) stop(404, 'missing')
    const m = db.prepare('SELECT id,type,size FROM media WHERE id=? AND user_id=?').get(mid, id) as { id: string, type: string, size: number } | undefined ?? stop(404, 'missing')
    return new Response(Readable.toWeb(createReadStream(join(config.dataDir, 'media', m.id))) as never, { headers: { 'content-type': m.type, 'content-length': String(m.size), 'cache-control': 'private, no-store' } })
  })
  return app
}
