import { addDays, isoOf } from '@openlife/shared/dates.ts'
import { newId, type HealthDay } from '@openlife/shared/schema.ts'
import { api, getSession, isLocal } from './api.ts'
import { Health, native, type HealthStatus } from './native.ts'
import { get, list, put, save, syncNow, type Edit } from './store.ts'

/** Without a server the phone files its own days, with the same rules as the server. */
function keepLocal(days: any[]) {
  const edits: Edit[] = []
  for (const { date, weights = [], ...day } of days) {
    if (Object.keys(day).length) edits.push({ kind: 'health', id: date, data: { ...get('health', date), ...day } as HealthDay })
    const known = list('weight').filter(w => w.data.date === date)
    for (const w of weights) { const id = `hc-${w.id}`.slice(0, 80); if (known.some(k => k.id === id || Math.abs(k.data.kg - w.kg) < 0.051)) continue; edits.push({ kind: 'weight', id, data: { date, kg: w.kg, time: w.time, source: w.source } }) }
  }
  if (edits.length) save(edits)
}
export async function pullHealth(days = 3): Promise<number> {
  if (!native) return 0
  const st = await Health.status(); if (!st.available || !st.types?.length) return 0
  const today = isoOf(new Date()); let n = 0
  // By month, so a year of history does not make one huge message.
  for (let to = today, left = days; left > 0; left -= 31, to = addDays(to, -31)) {
    const r = await Health.read({ from: addDays(to, -Math.min(30, left - 1)), to }); n += r.days.length
    if (isLocal()) keepLocal(r.days); else await api('/api/health/ingest', { days: r.days, timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone })
  }
  if (!isLocal()) await syncNow()
  return n
}
export async function connectHealth(): Promise<HealthStatus> {
  const st = await Health.request(), s = getSession()
  if (s && 'token' in s && s.token) await Health.connect({ server: s.server, token: s.token })
  return st
}
export { newId, put }
