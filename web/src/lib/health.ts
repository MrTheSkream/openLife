import { addDays, isoOf } from '@openlife/shared/dates.ts'
import { heartOf } from '@openlife/shared/effort.ts'
import { FIRST_DAYS, foodOut, type Sent } from '@openlife/shared/health-out.ts'
import { hollowDay, newId, type HealthDay } from '@openlife/shared/schema.ts'
import { api, getSession, isLocal } from './api.ts'
import { Health, native, type HealthStatus } from './native.ts'
import { dbName, get, list, put, save, settled, syncNow, type Edit } from './store.ts'

/** Without a server the phone files its own days, with the same rules as the server. */
function keepLocal(days: any[]) {
  const edits: Edit[] = []
  for (const { date, weights = [], fats = [], ...day } of days) {
    if (!hollowDay(day)) edits.push({ kind: 'health', id: date, data: { ...get('health', date), ...day } as HealthDay })
    const fatId = `hc-fat-${date}`, fat = [...fats].sort((a: any, b: any) => a.time < b.time ? -1 : 1)[0]
    if (fat && !list('measurement').some(m => m.data.date === date && (m.id === fatId || m.data.values.bodyFat != null))) edits.push({ kind: 'measurement', id: fatId, data: { date, values: { bodyFat: Math.round(fat.pct * 10) / 10 } } })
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
  await exchange().catch(() => {})
  return n
}
/** Finished workouts and typed weigh-ins go to Health Connect; the pulse of each set comes back. */
export async function exchange(): Promise<void> {
  if (!native) return
  const st = await Health.status(); if (!st.available) return
  const from = addDays(isoOf(new Date()), -14), sent = JSON.parse(localStorage.getItem('ol.hc') ?? '{}') as Record<string, number>
  if (st.write) {
    const ws = list('workout').filter(w => !w.data.active && w.data.date >= from && w.data.start && w.data.end && sent[w.id] !== w.updatedAt), ks = list('weight').filter(w => w.data.date >= from && w.data.time && !w.data.source && sent[w.id] !== w.updatedAt)
    if (ws.length + ks.length) {
      await Health.write({ workouts: ws.map(w => ({ id: w.id, version: w.updatedAt, start: w.data.start, end: w.data.end, title: w.data.name, notes: w.data.exercises.map(e => `${e.name}: ${e.sets.map(s => [s.reps, s.kg && `${s.kg} kg`, s.sec && `${s.sec} s`].filter(Boolean).join(' x ')).join(', ')}`).join('\n').slice(0, 1500), cardio: w.data.exercises.every(e => e.sets.every(s => s.distanceM)) })), weights: ks.map(w => ({ id: w.id, version: w.updatedAt, time: w.data.time, kg: w.data.kg })) })
      for (const x of [...ws, ...ks]) sent[x.id] = x.updatedAt
      localStorage.setItem('ol.hc', JSON.stringify(Object.fromEntries(Object.entries(sent).slice(-300))))
    }
  }
  if (st.types?.includes('heartRate')) for (const w of list('workout')) {
    const d = w.data; if (d.active || d.date < addDays(isoOf(new Date()), -3) || !d.start || !d.end || (d.heart && d.kcal && !d.exercises.some(e => e.sets.some(s => s.at && !s.hr)))) continue
    const { samples, kcal } = await Health.heart({ from: d.start, to: d.end }), heart = d.heart ?? heartOf(samples, d.start, d.end), more = { ...(heart && !d.heart ? { heart } : {}), ...(kcal && !d.kcal ? { kcal } : {}) }
    let n = Object.keys(more).length
    const exercises = d.exercises.map(e => ({ ...e, sets: e.sets.map(s => { if (!s.at || s.hr) return s; const t = Date.parse(s.at), near = samples.filter(([x]) => x > t - 45000 && x < t + 15000).map(([, v]) => v); if (!near.length) return s; n++; return { ...s, hr: Math.max(...near) } }) }))
    if (n) { put('workout', w.id, { ...d, ...more, exercises }); const now = list('workout').find(x => x.id === w.id); if (now && sent[w.id]) { sent[w.id] = now.updatedAt; localStorage.setItem('ol.hc', JSON.stringify(sent)) } }
  }
}
/** Meals and water to Health Connect: this phone's choice, off until the person turns it on. */
type FoodSend = { on: boolean, since: string, sent: Sent }
const foodKey = () => `ol.hcf.${dbName()}`
export const foodSend = (): FoodSend => { try { return { on: false, since: '', sent: {}, ...JSON.parse(localStorage.getItem(foodKey()) ?? '{}') } } catch { return { on: false, since: '', sent: {} } } }
const keepFood = (f: FoodSend) => localStorage.setItem(foodKey(), JSON.stringify(f))
let sending: Promise<void> | null = null
export const sendFood = (): Promise<void> => sending ??= (async () => {
  if (!native || !foodSend().on) return
  const { food } = await Health.status(), f = foodSend(); if (!food?.meals && !food?.water) return
  const o = foodOut({ diary: list('diary'), water: list('water'), sent: f.sent, since: f.since, settled: settled(), meals: food.meals, drinks: food.water })
  if (o.meals.length + o.waters.length + o.gone.meals.length + o.gone.waters.length) await Health.writeFood({ meals: o.meals, waters: o.waters, goneMeals: o.gone.meals, goneWaters: o.gone.waters })
  keepFood({ ...foodSend(), sent: o.sent })
})().finally(() => { sending = null })
/** Android is asked for the two permissions only now. False when the person refused both. */
export async function turnFoodOn(): Promise<boolean> {
  const { food } = await Health.askFood(); if (!food?.meals && !food?.water) return false
  const f = foodSend(); keepFood({ ...f, on: true, since: addDays(isoOf(new Date()), 1 - FIRST_DAYS) }); await sendFood(); return true
}
export const turnFoodOff = () => keepFood({ ...foodSend(), on: false })
/** Takes back from Health Connect everything this phone sent about food. */
export async function takeFoodBack(): Promise<void> { const f = foodSend(), of = (p: string) => Object.keys(f.sent).filter(k => k.startsWith(p)).map(k => k.slice(2)); await Health.writeFood({ meals: [], waters: [], goneMeals: of('m/'), goneWaters: of('w/') }); keepFood({ ...f, on: false, sent: {} }) }
/** Hands the address and the device's token to the hourly job. Repeating it is harmless. */
export async function keepConnected(): Promise<void> { const s = getSession(); if (native && s && 'token' in s && s.token) await Health.connect({ server: s.server, token: s.token }) }
export async function connectHealth(): Promise<HealthStatus> {
  const st = await Health.request()
  await keepConnected()
  return st
}
export { newId, put }
