import { addDays, isoOf, range, weekdayOf } from '@openlife/shared/dates.ts'
import { weekPlanOn } from '@openlife/shared/training.ts'
import { MEASURE_REMINDERS, dueDates, reminderOf, type MeasureReminder } from '@openlife/shared/recap.ts'
import { isQuiet } from '@openlife/shared/quiet.ts'
import type { Profile } from '@openlife/shared/schema.ts'
import { L } from './i18n.ts'
import { native } from './native.ts'
import { list } from './store.ts'

export const REMINDERS: { id: string, name: () => string, body: () => string, time: string, weekly?: number }[] = [
  { id: 'weigh', name: () => L('Me peser le matin', 'Morning weigh-in'), body: () => L('Pesée avant de boire et manger', 'Weigh in before eating or drinking'), time: '08:00' },
  { id: 'log', name: () => L('Noter mes repas le soir', 'Log meals in the evening'), body: () => L('As-tu tout noté aujourd’hui ?', 'Is everything logged today?'), time: '21:45' },
  { id: 'lunchbox', name: () => L('Préparer ma gamelle', 'Prepare my lunch box'), body: () => L('Pense à la gamelle de demain', 'Think of tomorrow’s lunch box'), time: '20:30' },
  { id: 'train', name: () => L('Ma séance', 'My workout'), body: () => L('Séance prévue aujourd’hui', 'Workout planned today'), time: '12:00' },
  { id: 'sleep', name: () => L('Aller me coucher', 'Go to bed'), body: () => L('C’est l’heure de couper les écrans', 'Time to put the screens away'), time: '23:30' },
  { id: 'report', name: () => L('Mon bilan du dimanche', 'My Sunday report'), body: () => L('Ta semaine est prête', 'Your week is ready'), time: '18:00', weekly: 0 },
]
export const lastMeasured = (k: MeasureReminder) => list(k === 'measure' ? 'measurement' : k).map(r => (r.data as { date: string }).date).sort().at(-1) ?? null
/** Weekdays with a workout, in the next seven days: with weeks that differ, the phone plans them again each time the app opens. */
const trainDays = () => { const p = list('plan')[0]?.data, today = isoOf(new Date()); return p ? range(today, addDays(today, 6)).filter(d => weekPlanOn(p, d)[String(weekdayOf(d)) as '0']?.length).map(weekdayOf) : [] }
/** The Android app plans them itself, so they work with no network and no server. */
export async function planReminders(p: Profile, ask = false): Promise<boolean> {
  if (!native) return false
  const { LocalNotifications: N } = await import('@capacitor/local-notifications'), perm = ask ? await N.requestPermissions() : await N.checkPermissions()
  const old = (await N.getPending()).notifications.filter(n => n.id < 70 || n.id > 99); if (old.length) await N.cancel({ notifications: old.map(n => ({ id: n.id })) })
  if (perm.display !== 'granted') return false
  const out: any[] = []; let id = 100
  const at = (title: string, body: string, time: string, days?: number[]) => { if (isQuiet(p.quiet, time)) return; const [hour, minute] = time.split(':').map(Number); if (days?.length && days.length < 7) for (const d of days) out.push({ id: id++, title, body, schedule: { on: { weekday: d + 1, hour, minute }, allowWhileIdle: true } }); else out.push({ id: id++, title, body, schedule: { on: { hour, minute }, allowWhileIdle: true } }) }
  for (const r of REMINDERS) { const s = p.reminders[r.id]; if (s?.on) at('openLife', r.body(), s.time ?? r.time, r.weekly != null ? [r.weekly] : r.id === 'train' ? trainDays() : s.days) }
  // Counted from the last measure: the next three dates are planned, and planned again at every start.
  for (const k of Object.keys(MEASURE_REMINDERS) as MeasureReminder[]) { const r = reminderOf(p, k); if (r.on) for (const d of dueDates(lastMeasured(k), r.everyDays, isoOf(new Date()), 3)) { const at = new Date(`${d}T${r.time}`); if (at > new Date()) out.push({ id: id++, title: 'openLife', body: { measure: L('C’est le jour des mensurations', 'Time to take your measurements'), photo: L('C’est le jour de la photo de progression', 'Time for your progress photo'), pressure: L('Prends ta tension, assis et au calme', 'Take your blood pressure, seated and calm') }[k], schedule: { at, allowWhileIdle: true } }) } }
  for (const s of list('supplement')) if (!s.data.paused) for (const t of s.data.times) at(s.data.name, s.data.dose || L('C’est l’heure', 'It is time'), t, s.data.days)
  if (out.length) await N.schedule({ notifications: out })
  void weekdayOf
  return true
}
