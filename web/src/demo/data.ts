// Eight weeks of invented data: for the online demo, the screenshots, and for trying the app.
import type { CatalogRow } from '@openlife/shared/foods.ts'
import type { Kind } from '@openlife/shared/schema.ts'

type Row = { kind: Kind, id: string, data: unknown }
const DAY = 864e5
export function demoRecords(foods: CatalogRow[], nameOf: (exercise: string) => string, lang: string, now = Date.now()): Row[] {
  const fr = lang === 'fr', rows = new Map(foods.map(r => [r[0], r]))
  let seed = 7
  const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647
  const iso = (d: number) => { const x = new Date(now - d * DAY); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}` }
  const at = (d: number, h: number, m = 0) => new Date(`${iso(d)}T${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:00`).toISOString()
  const out: Row[] = [], add = (kind: Kind, id: string, data: unknown) => out.push({ kind, id, data })
  add('profile', 'me', { name: 'Alex', sex: 'male', birthYear: 1992, heightCm: 180, lang, activity: 'light', goal: 'lose', goalKg: 76, paceKgWeek: 0.5, expenditure: 2650, proteinPerKg: 1.9, onboarded: true, seen: ['tour'], stepsGoal: 8000, reminders: { weigh: { on: true, time: '07:30' } } })
  type Dish = [string, number]
  const eat = (d: number, slot: string, h: number, l: Dish[]) => l.forEach(([code, g], i) => { const r = rows.get(code)!, k = g / 100; add('diary', `d${d}-${slot}-${i}`, { date: iso(d), slot, name: (fr ? r[1] : r[2]).split(/[,(]/)[0]!.trim(), foodId: `ciqual-${code}`, grams: g, time: at(d, h, 10), nutrients: Object.fromEntries(Object.entries(r[4]).map(([n, v]) => [n, Math.round(v * k * 100) / 100])) }) })
  const meals: Record<string, Dish[][]> = { breakfast: [[['32140', 60], ['ol-skyr', 200], ['13039', 150]], [['7001', 60], ['22010', 110], ['18004', 200]]], lunch: [[['36018', 170], ['9104', 180], ['20351', 150], ['17270', 8]], [['26039', 130], ['4003', 250], ['25604', 80], ['17270', 10]], [['6251', 150], ['9811', 180], ['20021', 150]]], dinner: [[['25996', 150], ['4102', 220], ['20336', 150]], [['22010', 165], ['7001', 70], ['25903', 300]], [['36306', 160], ['9341', 160], ['20305', 150], ['12812', 25]]], snacks: [[['19644', 200], ['15000', 20]], [['ol-whey', 30], ['13039', 160]]] }
  for (let d = 55; d >= 0; d--) for (const [slot, h] of [['breakfast', 8], ['lunch', 12], ['snacks', 16], ['dinner', 20]] as const) { if (d === 0 && slot === 'dinner') continue; const l = meals[slot]!; eat(d, slot, h, l[Math.floor(rnd() * l.length)]!.map(([c, g]) => [c, Math.round(g * (1.18 + rnd() * 0.34) / 5) * 5])) }
  for (let d = 55; d >= 0; d--) if (rnd() > 0.2 || d < 2) add('weight', `w${d}`, { date: iso(d), kg: Math.round((82.1 + d * 0.068 + (rnd() - 0.5) * 0.9) * 10) / 10, time: at(d, 7, 20) })
  for (let d = 55; d >= 0; d--) { const asleep = Math.round(405 + rnd() * 75), deep = Math.round(asleep * 0.2), rem = Math.round(asleep * 0.23); add('health', iso(d), { steps: d ? Math.round(5600 + rnd() * 6200) : 7120, distanceM: 6100, activeKcal: Math.round(280 + rnd() * 320), restingHr: Math.round(58 - (55 - d) * 0.06 + rnd() * 3), hrvMs: Math.round(44 + (55 - d) * 0.12 + rnd() * 10), heart: { min: 49, avg: 71, max: Math.round(135 + rnd() * 30) }, sleep: [{ id: `s${d}`, start: new Date(Date.parse(at(d, 7, 5)) - (asleep + 32) * 6e4).toISOString(), end: at(d, 7, 5), inBedMin: asleep + 32, asleepMin: asleep, stages: { deep, rem, light: asleep - deep - rem, awake: 32 } }], ...(d % 6 === 0 ? { activities: [{ id: `walk${d}`, start: at(d, 7, 40), end: at(d, 8, 27), type: 79, distanceM: 3900 + d * 12, kcal: 262 + d, hrAvg: 104, hrMax: 127 }] } : {}) }) }
  const names = fr ? ['Push', 'Pull', 'Jambes'] : ['Push', 'Pull', 'Legs'], ex: [string, number, number][][] = [[['bench-press', 60, 8], ['db-incline-press', 22, 10], ['db-shoulder-press', 18, 10], ['lateral-raise', 8, 14], ['triceps-pushdown', 25, 12]], [['lat-pulldown', 55, 10], ['barbell-row', 55, 8], ['face-pull', 20, 14], ['curl-incline', 11, 10], ['curl-hammer', 13, 10]], [['squat', 80, 6], ['rdl', 70, 9], ['leg-press', 130, 12], ['leg-curl-lying', 40, 12], ['calf-raise', 40, 15]]]
  names.forEach((n, i) => add('routine', `r${i}`, { name: n, items: ex[i]!.map(([e, kg, reps]) => ({ exerciseId: e, restSec: 90, sets: Array.from({ length: 3 }, () => ({ type: 'work', reps, repsMax: reps + 2, kg })), progression: { rule: 'double', stepKg: kg > 40 ? 2.5 : 1 } })) }))
  const wd = new Date(now).getDay(); add('plan', 'me', { mode: 'week', week: { [wd]: ['r0'], [(wd + 2) % 7]: ['r1'], [(wd + 4) % 7]: ['r2'] } })
  for (let d = 54; d > 0; d--) { const off = [0, 2, 4].indexOf((7 - (d % 7)) % 7); if (off < 0) continue; const week = Math.floor((55 - d) / 7); add('workout', `t${d}`, { date: iso(d), name: names[off], routineId: `r${off}`, start: at(d, 18, 5), end: at(d, 19, 3), durationSec: 3480, exercises: ex[off]!.map(([e, kg, reps]) => ({ exerciseId: e, name: nameOf(e), restSec: 90, sets: Array.from({ length: 3 }, (_, s) => ({ type: 'work', done: true, kg: Math.max(1, Math.round((kg * (0.88 + week * 0.018)) / (kg > 40 ? 2.5 : 1)) * (kg > 40 ? 2.5 : 1)), reps: reps + (s ? 0 : 1) - (rnd() > 0.8 ? 1 : 0) })) })) }) }
  for (const [h, ml] of [[8, 330], [11, 500], [15, 500]] as const) add('water', `h${h}`, { date: iso(0), ml, time: at(0, h) })
  return out
}
