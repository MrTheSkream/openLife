import * as webpush from 'web-push'
import { isoIn, weekdayOf } from '@openlife/shared/dates.ts'
import { dueDates, reminderOf, type MeasureReminder } from '@openlife/shared/recap.ts'
import { isQuiet } from '@openlife/shared/quiet.ts'
import { weekPlanOn } from '@openlife/shared/training.ts'
import { config } from './config.ts'
import { say } from './text.ts'
import { lastMeasure } from './mcp-progress.ts'
import type { Db } from './db.ts'
import type { Store } from './store.ts'

export function vapid(db: Db): { publicKey: string, privateKey: string } {
  const r = db.prepare("SELECT value FROM settings WHERE key='vapid'").get() as { value: string } | undefined
  if (r) return JSON.parse(r.value)
  const k = webpush.generateVAPIDKeys(); db.prepare("INSERT INTO settings(key,value) VALUES('vapid',?)").run(JSON.stringify(k)); return k
}
const TEXT: Record<string, { fr: string, en: string, url: string, weekly?: number }> = {
  weigh: { fr: 'Pesée avant de boire et manger', en: 'Weigh in before eating or drinking', url: '/#/weight' }, log: { fr: 'As-tu tout noté aujourd’hui ?', en: 'Is everything logged today?', url: '/#/food' }, lunchbox: { fr: 'Pense à la gamelle de demain', en: 'Think of tomorrow’s lunch box', url: '/#/recipes' },
  train: { fr: 'Séance prévue aujourd’hui', en: 'Workout planned today', url: '/#/train' }, sleep: { fr: 'C’est l’heure de couper les écrans', en: 'Time to put the screens away', url: '/' }, report: { fr: 'Ta semaine est prête', en: 'Your week is ready', url: '/#/report', weekly: 0 },
  measure: { fr: 'C’est le jour des mensurations', en: 'Time to take your measurements', url: '/#/measures' }, photo: { fr: 'C’est le jour de la photo de progression', en: 'Time for your progress photo', url: '/#/photos' }, pressure: { fr: 'Prends ta tension, assis et au calme', en: 'Take your blood pressure, seated and calm', url: '/#/pressure' },
}
/** What is due for one person at one minute of their own day. */
export function dueNow(store: Store, user: string, now: Date): { body: string, tag: string, url: string }[] {
  const p = store.get(user, 'profile', 'me'); if (!p) return []
  const tz = p.timeZone ?? 'UTC', time = new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(now), today = isoIn(now, tz), day = weekdayOf(today), out: { body: string, tag: string, url: string }[] = []
  if (isQuiet(p.quiet, time)) return out
  for (const [id, r] of Object.entries(p.reminders)) {
    const t = TEXT[id]; if (!t || !r.on || r.time !== time || (t.weekly != null && t.weekly !== day)) continue
    if (id === 'weigh' && store.list(user, 'weight', { from: today, to: today }).length) continue
    if (id === 'train') { const plan = store.get(user, 'plan', 'me'); if (!(plan?.overrides[today] ?? (plan && weekPlanOn(plan, today)[String(day) as '0']))?.length || store.list(user, 'workout', { from: today, to: today }).length) continue }
    if (id === 'measure' || id === 'photo' || id === 'pressure') if (dueDates(lastMeasure(store, user, id), reminderOf(p, id as MeasureReminder).everyDays, today)[0] !== today) continue
    out.push({ body: say(p.lang, t.fr, t.en), tag: id, url: t.url })
  }
  for (const s of store.list(user, 'supplement')) if (!s.data.paused && s.data.times.includes(time) && (!s.data.days?.length || s.data.days.includes(day))) out.push({ body: [s.data.name, s.data.dose].filter(Boolean).join(', '), tag: `s-${s.id}`, url: '/' })
  return out
}
let ready = false
export function startPush(db: Db, store: Store) {
  ready = true
  const k = vapid(db); webpush.setVapidDetails(config.publicUrl.startsWith('https') ? config.publicUrl : 'https://example.com', k.publicKey, k.privateKey)
  let last = Math.floor(Date.now() / 60000)
  return setInterval(() => {
    const m = Math.floor(Date.now() / 60000); if (m === last) return; last = m
    for (const { user_id: u } of db.prepare('SELECT DISTINCT user_id FROM push').all() as { user_id: string }[]) for (const n of dueNow(store, u, new Date(m * 60000)))
      pushTo(db, u, n)
  }, 5000).unref()
}
/** To every browser where this person allowed notifications. Does nothing until startPush has run. */
export function pushTo(db: Db, user: string, n: { body: string, tag: string, url: string }) {
  if (!ready) return
  for (const s of db.prepare('SELECT endpoint,keys FROM push WHERE user_id=?').all(user) as { endpoint: string, keys: string }[])
    webpush.sendNotification({ endpoint: s.endpoint, keys: JSON.parse(s.keys) }, JSON.stringify({ title: 'openLife', ...n }), { TTL: 3600 }).catch(e => { if (e?.statusCode === 404 || e?.statusCode === 410) db.prepare('DELETE FROM push WHERE endpoint=?').run(s.endpoint) })
}
