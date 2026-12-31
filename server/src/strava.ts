import { isoIn } from '@openlife/shared/dates.ts'
import type { Workout } from '@openlife/shared/schema.ts'
import { counts, volumeOf } from '@openlife/shared/training.ts'
import { toShown, unitName, unitsOf } from '@openlife/shared/units.ts'
import { config } from './config.ts'
import { send, whyNot } from './fetch.ts'
import { Hopeless, type Outbox } from './outbox.ts'
import type { Services } from './services.ts'
import type { Store } from './store.ts'

type Keys = { clientId: string, clientSecret: string, access?: string, refresh?: string, expires?: number }
export type StravaState = { auto?: boolean, athlete?: string, okAt?: number, error?: string | null, errorAt?: number }
const NAME = 'strava', form = (o: Record<string, string>) => new URLSearchParams(o).toString(), FORM = { 'content-type': 'application/x-www-form-urlencoded' }
/** Local time without a zone, the way Strava asks for it. */
const localTime = (d: Date, tz: string) => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).formatToParts(d).map(x => [x.type, x.value])); return `${isoIn(d, tz)}T${p.hour}:${p.minute}:${p.second}Z` }
/** Sends finished workouts to Strava with the person's own Strava app: no key is shared between accounts. */
export class Strava {
  s: Services; out: Outbox; store: Store
  constructor(s: Services, out: Outbox, store: Store) { this.s = s; this.out = out; this.store = store; out.hands.strava = j => this.upload(j.user_id, j.ref) }
  redirect = `${config.publicUrl}/api/strava/callback`
  status(user: string) { const k = this.s.secret<Keys>(user, NAME), st = this.s.state<StravaState>(user, NAME); return { configured: !!k, sealed: !!st && !k, clientId: k?.clientId ?? null, connected: !!k?.refresh, auto: st?.auto ?? true, athlete: st?.athlete ?? null, okAt: st?.okAt ?? null, error: st?.error ?? null, errorAt: st?.errorAt ?? null, domain: new URL(config.publicUrl).hostname, recent: this.out.recent(user, 'strava', '') } }
  configure(user: string, clientId: string, clientSecret: string) { this.s.keep(user, NAME, { clientId, clientSecret } satisfies Keys); this.s.note(user, NAME, { auto: true, athlete: undefined, error: null }) }
  auto(user: string, auto: boolean) { this.s.note(user, NAME, { auto }) }
  authorize(user: string, state: string): string | null { const k = this.s.secret<Keys>(user, NAME); return k && `${config.stravaUrl}/oauth/authorize?${form({ client_id: k.clientId, redirect_uri: this.redirect, response_type: 'code', approval_prompt: 'auto', scope: 'read,activity:write', state })}` }
  private async token(user: string, k: Keys, more: Record<string, string>): Promise<{ k: Keys, athlete?: { firstname?: string, lastname?: string } }> {
    const r = await send(`${config.stravaUrl}/api/v3/oauth/token`, { method: 'POST', trusted: true, headers: FORM, body: form({ client_id: k.clientId, client_secret: k.clientSecret, ...more }) })
    if (r.status !== 200) throw r.status >= 500 || r.status === 429 ? new Error(`http ${r.status}`) : new Hopeless('reconnect')
    const j = JSON.parse(r.body.toString()), next: Keys = { ...k, access: String(j.access_token), refresh: String(j.refresh_token), expires: Number(j.expires_at) * 1000 }
    this.s.keep(user, NAME, next); return { k: next, athlete: j.athlete }
  }
  async finish(user: string, code: string) { const k = this.s.secret<Keys>(user, NAME); if (!k) throw new Hopeless('missing'); const r = await this.token(user, k, { grant_type: 'authorization_code', code }); this.s.note(user, NAME, { athlete: [r.athlete?.firstname, r.athlete?.lastname].filter(Boolean).join(' ').slice(0, 80), error: null }) }
  async disconnect(user: string) {
    const k = this.s.secret<Keys>(user, NAME); this.s.drop(user, NAME)
    if (k?.access) await send(`${config.stravaUrl}/oauth/deauthorize`, { method: 'POST', trusted: true, headers: { ...FORM, authorization: `Bearer ${k.access}` }, body: '' }).catch(() => {})
  }
  /** Once per workout: the outbox remembers what already left. */
  queue(user: string, workoutId: string, auto: boolean) { const st = this.s.state<StravaState>(user, NAME); if (!st || (auto && st.auto === false) || !this.s.secret<Keys>(user, NAME)?.refresh) return false; this.out.add(user, 'strava', '', 'workout', workoutId, {}); return true }
  private async upload(user: string, id: string) {
    try {
      let k = this.s.secret<Keys>(user, NAME); const w = this.store.get(user, 'workout', id); if (!k?.refresh) throw new Hopeless('reconnect'); if (!w || w.active) return
      if ((k.expires ?? 0) < Date.now() + 300000) k = (await this.token(user, k, { grant_type: 'refresh_token', refresh_token: k.refresh })).k
      const go = (x: Keys) => send(`${config.stravaUrl}/api/v3/activities`, { method: 'POST', trusted: true, headers: { ...FORM, authorization: `Bearer ${x.access}` }, body: form(this.activity(user, w)) })
      let r = await go(k); if (r.status === 401) r = await go((await this.token(user, k, { grant_type: 'refresh_token', refresh_token: k.refresh! })).k)
      if (r.status === 401 || r.status === 403) throw new Hopeless('reconnect')
      // 409: this activity is already there.
      if ((r.status < 200 || r.status > 299) && r.status !== 409) throw r.status >= 500 || r.status === 429 ? new Error(`http ${r.status}`) : new Hopeless(`http ${r.status}`)
      this.s.note(user, NAME, { okAt: Date.now(), error: null })
    } catch (e) { this.s.note(user, NAME, { error: e instanceof Hopeless ? e.message : whyNot(e), errorAt: Date.now() }); throw e }
  }
  /** Reps next to a volume that counts the body would tell everybody on Strava what the person weighs: it is left out here. */
  private activity(user: string, w: Workout): Record<string, string> {
    const p = this.store.get(user, 'profile', 'me'), u = unitsOf(p), tz = p?.timeZone ?? 'UTC', n = (kg: number) => `${toShown(u, 'kg', kg)} ${unitName(u, 'kg')}`, sets = w.exercises.flatMap(e => e.sets.filter(counts)), metres = sets.reduce((a, s) => a + (s.distanceM ?? 0), 0)
    const lines = w.exercises.flatMap(e => { const l = e.sets.filter(counts); return l.length ? [`${e.name}: ${l.map(s => [s.reps != null && `${s.reps}`, s.kg && `× ${n(s.kg)}`, s.sec && `${s.sec} s`].filter(Boolean).join(' ')).join(', ')}`] : [] }), vol = volumeOf({ ...w, exercises: w.exercises.map(({ bodyKg: _, ...e }) => e) })
    return { name: w.name, sport_type: sets.length && sets.every(s => s.distanceM) ? 'Workout' : 'WeightTraining', start_date_local: w.start ? localTime(new Date(w.start), tz) : `${w.date}T12:00:00Z`, elapsed_time: String(Math.max(60, Math.round(w.durationSec ?? 3600))), description: [...lines, vol ? `Volume: ${n(vol)}` : ''].filter(Boolean).join('\n').slice(0, 3000), ...(metres ? { distance: String(Math.round(metres)) } : {}) }
  }
}
