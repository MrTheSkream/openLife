import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { promisify } from 'node:util'
import { gunzip, gzip } from 'node:zlib'
import { addDays, isoIn } from '@openlife/shared/dates.ts'
import { kindNames, type Change, type Kind } from '@openlife/shared/schema.ts'
import { config } from './config.ts'
import { checkAddress, send, whyNot, type Ask } from './fetch.ts'
import { MEDIA_MAX, MEDIA_QUOTA, mediaType } from './media.ts'
import type { Services } from './services.ts'
import type { Store } from './store.ts'

type Keys = { url: string, user: string, pass: string }
export type BackupState = { okAt?: number, size?: number, error?: string | null, errorAt?: number, fails?: number, file?: string }
const NAME = 'webdav', FILE = /^openlife-\d{4}-\d{2}-\d{2}(-before-restore)?\.json\.gz$/, KEEP = 30, MAX = 100 * 1024 * 1024
const zip = promisify(gzip), unzip = promisify(gunzip) as (b: Buffer, o: object) => Promise<Buffer>
const PROPS = '<?xml version="1.0"?><d:propfind xmlns:d="DAV:"><d:prop><d:getcontentlength/><d:getlastmodified/></d:prop></d:propfind>'
type Saved = { app: string, records: { kind: string, id: string, updatedAt?: number, data: unknown }[], media?: { id: string, type: string, size: number }[] }

/** Each person's own copy, once a day, on a WebDAV folder of theirs (Nextcloud, a NAS…). */
export class Backups {
  s: Services; store: Store; running = new Set<string>()
  constructor(s: Services, store: Store) { this.s = s; this.store = store }
  status(user: string) { const k = this.s.secret<Keys>(user, NAME), st = this.s.state<BackupState>(user, NAME); return { on: !!st, sealed: !!st && !k, url: k?.url ?? null, user: k?.user ?? null, ...st, running: this.running.has(user) } }
  /** Without a new password the old one is kept, but only for the same server. */
  async configure(user: string, c: { url: string, user: string, pass?: string | undefined }) {
    const u = checkAddress(c.url); if (!u.pathname.endsWith('/')) u.pathname += '/'; u.search = u.hash = ''
    const old = this.s.secret<Keys>(user, NAME); if (c.pass == null && (!old || new URL(old.url).origin !== u.origin || old.user !== c.user)) throw new Error('password')
    const k: Keys = { url: u.href, user: c.user, pass: c.pass ?? old!.pass }
    await this.folder(k, ''); await this.folder(k, 'media/')
    this.s.keep(user, NAME, k); this.s.note(user, NAME, { error: null, fails: 0 }, Date.now())
  }
  stop(user: string) { this.s.drop(user, NAME) }
  private ask(k: Keys, path: string, o: Ask) { return send(new URL(path, k.url).href, { timeout: 60000, ...o, headers: { ...o.headers, authorization: `Basic ${Buffer.from(`${k.user}:${k.pass}`).toString('base64')}` } }) }
  private async folder(k: Keys, path: string) {
    const r = await this.ask(k, path, { method: 'PROPFIND', headers: { depth: '0', 'content-type': 'application/xml' }, body: PROPS, max: 5e6 })
    if (r.status === 207) return
    if (r.status !== 404) throw new Error(`http ${r.status}`)
    const m = await this.ask(k, path, { method: 'MKCOL' }); if (m.status !== 201 && m.status !== 405) throw new Error(`http ${m.status}`)
  }
  private async names(k: Keys, path: string): Promise<{ name: string, size: number }[]> {
    const r = await this.ask(k, path, { method: 'PROPFIND', headers: { depth: '1', 'content-type': 'application/xml' }, body: PROPS, max: 20e6 }); if (r.status !== 207) throw new Error(`http ${r.status}`)
    return [...r.body.toString('utf8').matchAll(/<(?:\w+:)?response[\s>][\s\S]*?<\/(?:\w+:)?response>/gi)].flatMap(([x]) => { const href = x.match(/<(?:\w+:)?href[^>]*>([^<]+)</i)?.[1]?.trim(); if (!href || href.endsWith('/')) return []; let name = ''; try { name = decodeURIComponent(href.split('/').at(-1)!) } catch { return [] } return [{ name, size: Number(x.match(/getcontentlength[^>]*>(\d+)</i)?.[1] ?? 0) }] })
  }
  private async put(k: Keys, path: string, body: Buffer, type: string) { const r = await this.ask(k, path, { method: 'PUT', body, headers: { 'content-type': type }, timeout: 120000 }); if (r.status < 200 || r.status > 299) throw new Error(`http ${r.status}`) }
  private all(user: string): Saved { return { app: 'openLife', version: 1, exportedAt: new Date().toISOString(), records: kindNames.flatMap(x => this.store.list(user, x)), media: this.store.db.prepare('SELECT id,type,size FROM media WHERE user_id=?').all(user) as Saved['media'] } as Saved }
  /** Next night at three, on the person's own clock. */
  private night(user: string, now: number) { const tz = this.store.get(user, 'profile', 'me')?.timeZone ?? 'UTC', h = Number(new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', hourCycle: 'h23' }).format(now)), m = Math.floor(Math.random() * 30); return now + (((3 - h + 24) % 24 || 24) * 60 + m) * 60000 }
  async run(user: string, now = Date.now(), tag = ''): Promise<{ ok: boolean, error?: string }> {
    if (this.running.has(user)) return { ok: false, error: 'busy' }
    this.running.add(user)
    try {
      const k = this.s.secret<Keys>(user, NAME); if (!k) throw new Error('sealed')
      const day = isoIn(new Date(now), this.store.get(user, 'profile', 'me')?.timeZone ?? 'UTC'), file = `openlife-${day}${tag}.json.gz`, all = this.all(user), body = await zip(Buffer.from(JSON.stringify(all)))
      await this.folder(k, ''); await this.folder(k, 'media/')
      // Photos never change, so only the missing ones travel.
      const there = new Map((await this.names(k, 'media/')).map(x => [x.name, x.size]))
      for (const m of all.media ?? []) if (there.get(m.id) !== m.size) await this.put(k, `media/${encodeURIComponent(m.id)}`, await readFile(join(config.dataDir, 'media', m.id)), m.type)
      await this.put(k, file, body, 'application/gzip')
      const mine = (await this.names(k, '')).map(x => x.name).filter(x => FILE.test(x)).sort()
      if (!mine.includes(file)) throw new Error('missing')
      for (const x of mine.filter(x => x.slice(9, 19) < addDays(day, -1)).slice(0, Math.max(0, mine.length - KEEP))) await this.ask(k, x, { method: 'DELETE' })
      if (this.s.state(user, NAME)) this.s.note(user, NAME, { okAt: now, size: body.length, file, error: null, fails: 0 }, this.night(user, now))
      return { ok: true }
    } catch (e) {
      const st = this.s.state<BackupState>(user, NAME), fails = (st?.fails ?? 0) + 1, error = (e as Error).message === 'sealed' ? 'sealed' : (e as Error).message === 'missing' ? 'missing' : whyNot(e)
      if (st) this.s.note(user, NAME, { error, errorAt: now, fails }, now + Math.min(12, 2 ** (fails - 1)) * 3600000)
      return { ok: false, error }
    } finally { this.running.delete(user) }
  }
  async tick(now = Date.now()) { for (const u of this.s.due(NAME, now)) await this.run(u, now) }
  async files(user: string) { const k = this.s.secret<Keys>(user, NAME); if (!k) throw new Error('sealed'); return (await this.names(k, '')).filter(x => FILE.test(x.name)).sort((a, b) => a.name < b.name ? 1 : -1) }
  /** First what is in the file, then, once confirmed, everything in it put back. What was added since stays. */
  async restore(user: string, file: string, apply: boolean): Promise<{ counts: Record<string, number>, photos: number, changed: number, lost: number }> {
    if (!FILE.test(file)) throw new Error('missing')
    const k = this.s.secret<Keys>(user, NAME); if (!k) throw new Error('sealed')
    const r = await this.ask(k, file, { max: MAX, timeout: 120000 }); if (r.status !== 200) throw new Error(`http ${r.status}`)
    let j: Saved; try { j = JSON.parse((await unzip(r.body, { maxOutputLength: MAX })).toString('utf8')) } catch { throw new Error('unreadable') }
    if (j?.app !== 'openLife' || !Array.isArray(j.records)) throw new Error('unreadable')
    const known = new Set<string>(kindNames), rows = j.records.filter(x => known.has(x?.kind) && typeof x.id === 'string'), counts: Record<string, number> = {}, now = Date.now(); let changed = 0, lost = 0
    for (const x of rows) { counts[x.kind] = (counts[x.kind] ?? 0) + 1; if (JSON.stringify(this.store.get(user, x.kind as Kind, x.id)) !== JSON.stringify(x.data)) changed++ }
    const media = (j.media ?? []).filter(m => typeof m?.id === 'string' && /^[\w-]{1,80}$/.test(m.id))
    if (!apply) return { counts, photos: media.length, changed, lost }
    const saved = await this.run(user, now, '-before-restore'); if (!saved.ok) throw new Error(saved.error)
    const last = this.store.db.prepare('SELECT updated FROM records WHERE user_id=? AND kind=? AND id=?'), at = (x: Saved['records'][number]) => Math.max(now, (last.get(user, x.kind, x.id) as { updated: number } | undefined)?.updated ?? 0)
    for (let i = 0; i < rows.length; i += 1000) this.store.apply(user, rows.slice(i, i + 1000).map(x => ({ kind: x.kind as Kind, id: x.id, data: x.data, updatedAt: at(x) }) satisfies Change), now)
    for (const m of media) {
      if (this.store.db.prepare('SELECT 1 FROM media WHERE id=?').get(m.id)) continue
      const f = await this.ask(k, `media/${encodeURIComponent(m.id)}`, { max: MEDIA_MAX, timeout: 120000 }).catch(() => null), type = f?.status === 200 ? mediaType(f.body) : undefined, used = (this.store.db.prepare('SELECT coalesce(sum(size),0) n FROM media WHERE user_id=?').get(user) as { n: number }).n
      if (!f || !type || used + f.body.length > MEDIA_QUOTA) { lost++; continue }
      await writeFile(join(config.dataDir, 'media', m.id), f.body, { mode: 0o600 }); this.store.db.prepare('INSERT OR IGNORE INTO media(id,user_id,type,size,created) VALUES(?,?,?,?,?)').run(m.id, user, type, f.body.length, now)
    }
    return { counts, photos: media.length, changed, lost }
  }
}
