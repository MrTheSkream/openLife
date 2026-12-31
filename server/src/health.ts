import { healthIngest, hollowDay, type HealthDay } from '@openlife/shared/schema.ts'
import type { z } from 'zod'
import { Invalid, type Store } from './store.ts'

/**
 * Days read from Health Connect. The phone sends the last few days again and again, so everything here
 * can be repeated without doubling anything. A value missing from this send never erases a known one.
 */
export function ingest(store: Store, user: string, body: unknown): { days: number, weights: number, fats?: number } {
  const p = healthIngest.safeParse(body)
  if (!p.success) throw new Invalid(p.error.issues.slice(0, 3).map(i => `${i.path.join('.')}: ${i.message}`).join('; '))
  const { days, timeZone } = p.data as z.infer<typeof healthIngest>
  if (timeZone) { const me = store.get(user, 'profile', 'me'); if (me && me.timeZone !== timeZone) store.put(user, 'profile', 'me', { ...me, timeZone }) }
  let n = 0, weights = 0, fats = 0
  for (const { date, weights: list, fats: fat, ...day } of days) {
    if (!hollowDay(day)) {
      const old: HealthDay = store.get(user, 'health', date) ?? {}
      store.put(user, 'health', date, { ...old, ...day })
      n++
    }
    if (fat?.length) fats += keepFat(store, user, date, fat)
    if (!list?.length) continue
    const known = store.list(user, 'weight', { from: date, to: date })
    for (const w of list) {
      const id = `hc-${w.id}`.slice(0, 80)
      if (known.some(k => k.id === id)) continue
      // The person removed it here: the phone must not bring it back.
      if (store.db.prepare('SELECT 1 FROM records WHERE user_id=? AND kind=? AND id=?').get(user, 'weight', id)) continue
      // The same weigh-in, passed on by another app under another id.
      if (known.some(k => Math.abs(k.data.kg - w.kg) < 0.051 && (!k.data.time || Math.abs(Date.parse(k.data.time) - Date.parse(w.time)) < 600000))) continue
      const data = { date, kg: w.kg, time: w.time, source: w.source ?? 'health-connect' }
      store.put(user, 'weight', id, data); known.push({ kind: 'weight', id, updatedAt: 0, data }); weights++
    }
  }
  return { days: n, weights, ...(fats ? { fats } : {}) }
}
/** One body fat reading a day, the first one: scales are read in the morning, and it moves by points within a day. */
function keepFat(store: Store, user: string, date: string, list: NonNullable<z.infer<typeof healthIngest>['days'][number]['fats']>): number {
  const id = `hc-fat-${date}`, first = [...list].sort((a, b) => a.time < b.time ? -1 : 1)[0]!, bodyFat = Math.round(first.pct * 10) / 10
  const known = store.list(user, 'measurement', { from: date, to: date }), mine = known.find(k => k.id === id)
  if (known.some(k => k.id !== id && k.data.values.bodyFat != null) || mine?.data.values.bodyFat === bodyFat) return 0
  // Removed here: the phone must not bring it back.
  if (!mine && store.db.prepare('SELECT 1 FROM records WHERE user_id=? AND kind=? AND id=?').get(user, 'measurement', id)) return 0
  store.put(user, 'measurement', id, { date, values: { ...mine?.data.values, bodyFat } }); return 1
}
