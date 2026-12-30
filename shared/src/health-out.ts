// Meals and water on their way to Health Connect. What was sent is remembered with its version, so that a change is sent
// again, a deletion follows, and nothing goes twice.
import { addDays, isoOf } from './dates.ts'
import type { DiaryEntry, Nutrients, Rec } from './schema.ts'

export const MEAL_TYPES = ['breakfast', 'lunch', 'dinner', 'snack', 'unknown'] as const
export type MealOut = { id: string, version: number, start: string, end: string, name: string, meal: typeof MEAL_TYPES[number], nutrients: Nutrients }
export type WaterOut = { id: string, version: number, start: string, end: string, ml: number }
/** Version sent, by "m/<id of the entry>" or "w/<id of the drink>". */
export type Sent = Record<string, number>
/** Days taken along when the switch is turned on, and how long an entry is still followed. */
export const FIRST_DAYS = 7, FOLLOW_DAYS = 90
const HOURS: Record<string, [number, number]> = { breakfast: [8, 0], lunch: [12, 30], dinner: [19, 30], snacks: [16, 0] }
const MEAL: Record<string, MealOut['meal']> = { breakfast: 'breakfast', lunch: 'lunch', dinner: 'dinner', snacks: 'snack' }
/** A minute long. The time logged when it belongs to that day, else the usual hour of the meal; never in the future. */
function when(date: string, time: string | undefined, usual: [number, number], now: Date) {
  const [y, m, d] = date.split('-').map(Number) as [number, number, number], said = time ? new Date(time) : null, day = said && !Number.isNaN(said.getTime()) ? isoOf(said) : ''
  // A bite after midnight can still count for the day before.
  const at = said && (day === date || (day === addDays(date, 1) && said.getHours() < 6)) ? said : new Date(y, m - 1, d, ...usual), start = Math.min(at.getTime(), now.getTime() - 120000)
  return { start: new Date(start).toISOString(), end: new Date(start + 60000).toISOString() }
}
/**
 * What to send and to delete now, and what will be known as sent once that is done. Planned entries stay here.
 * `settled` is false while the records of this device may be incomplete: then nothing is taken for deleted.
 */
export function foodOut(o: { diary: Rec<'diary'>[], water: Rec<'water'>[], sent: Sent, since: string, now?: Date, settled?: boolean, meals?: boolean, drinks?: boolean }): { meals: MealOut[], waters: WaterOut[], gone: { meals: string[], waters: string[] }, sent: Sent } {
  const now = o.now ?? new Date(), today = isoOf(now), old = addDays(today, -FOLLOW_DAYS), sent: Sent = {}, meals: MealOut[] = [], waters: WaterOut[] = [], gone = { meals: [] as string[], waters: [] as string[] }, live = new Set<string>()
  const pass = (key: string, date: string, version: number, allowed: boolean) => {
    live.add(key); const was = o.sent[key]
    if (date < old) return false
    if (!allowed || was === version || (was == null && date < o.since)) { if (was != null) sent[key] = was; return false }
    sent[key] = version; return true
  }
  for (const r of o.diary) { const e: DiaryEntry = r.data; if (e.planned || e.date > today || !Object.keys(e.nutrients).length) continue; if (pass(`m/${r.id}`, e.date, r.updatedAt, o.meals !== false)) meals.push({ id: r.id, version: r.updatedAt, ...when(e.date, e.time, HOURS[e.slot] ?? [12, 0], now), name: e.name, meal: MEAL[e.slot] ?? 'unknown', nutrients: e.nutrients }) }
  for (const r of o.water) if (r.data.date <= today && pass(`w/${r.id}`, r.data.date, r.updatedAt, o.drinks !== false)) waters.push({ id: r.id, version: r.updatedAt, ...when(r.data.date, r.data.time, [12, 0], now), ml: r.data.ml })
  for (const [key, v] of Object.entries(o.sent)) if (!live.has(key)) { const m = key.startsWith('m/'); if (o.settled === false || (m ? o.meals : o.drinks) === false) sent[key] = v; else (m ? gone.meals : gone.waters).push(key.slice(2)) }
  return { meals, waters, gone, sent }
}
