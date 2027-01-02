// Sports and recovery sessions, from the phone or typed in, and how long each muscle needs to be fresh again.
import type { Activity, Exercise, Muscle, Rec, Workout } from './schema.ts'
import { counts, endOf } from './training.ts'

/** `load`: hard sets one hour at a medium pace is worth for each muscle. Our own estimate, shown as one in the app. */
type Kind = { fr: string, en: string, hc?: number[], load?: Partial<Record<Muscle, number>>, distance?: true, recovery?: true }
const LEGS = (n: number) => ({ quads: n, hamstrings: n, glutes: n * 0.8, calves: n })
export const ACTIVITIES: Record<string, Kind> = {
  run: { fr: 'Course à pied', en: 'Running', hc: [56, 57], distance: true, load: { ...LEGS(7), calves: 9, hipFlexors: 5 } },
  walk: { fr: 'Marche', en: 'Walking', hc: [79], distance: true, load: { calves: 1.5, glutes: 1 } },
  hike: { fr: 'Randonnée', en: 'Hiking', hc: [37, 63], distance: true, load: { ...LEGS(3), calves: 4 } },
  bike: { fr: 'Vélo', en: 'Cycling', hc: [8, 9], distance: true, load: { quads: 6, glutes: 4, hamstrings: 3, calves: 2 } },
  swim: { fr: 'Natation', en: 'Swimming', hc: [73, 74], distance: true, load: { lats: 6, frontDelts: 5, triceps: 4, upperBack: 4, abs: 2 } },
  row: { fr: 'Rameur, aviron', en: 'Rowing', hc: [53, 54, 46], distance: true, load: { upperBack: 6, lats: 6, quads: 5, glutes: 3, lowerBack: 4, biceps: 3 } },
  football: { fr: 'Football', en: 'Football (soccer)', hc: [64], load: { ...LEGS(7), adductors: 6, hipFlexors: 4 } },
  rugby: { fr: 'Rugby', en: 'Rugby', hc: [55, 28, 29], load: { ...LEGS(7), frontDelts: 4, traps: 4, neck: 3 } },
  basketball: { fr: 'Basket', en: 'Basketball', hc: [5], load: { ...LEGS(6), calves: 8 } },
  handball: { fr: 'Handball', en: 'Handball', hc: [35, 80], load: { ...LEGS(6), frontDelts: 5, triceps: 3 } },
  volleyball: { fr: 'Volley', en: 'Volleyball', hc: [78], load: { quads: 5, calves: 6, glutes: 4, frontDelts: 4 } },
  tennis: { fr: 'Tennis, padel', en: 'Tennis, padel', hc: [76], load: { quads: 5, calves: 6, glutes: 3, forearms: 5, frontDelts: 4, obliques: 3 } },
  racket: { fr: 'Badminton, squash, ping-pong', en: 'Badminton, squash, table tennis', hc: [2, 50, 66, 75], load: { quads: 5, calves: 5, glutes: 4, forearms: 4, frontDelts: 3 } },
  ice: { fr: 'Patin, hockey, roller', en: 'Skating, hockey', hc: [38, 39, 52, 60], load: { quads: 6, glutes: 6, adductors: 5, abductors: 4 } },
  ski: { fr: 'Ski, snowboard', en: 'Skiing, snowboarding', hc: [61, 62], load: { quads: 5, glutes: 4, hamstrings: 3, calves: 3, abs: 2 } },
  climb: { fr: 'Escalade', en: 'Climbing', hc: [51], load: { forearms: 9, lats: 7, biceps: 5, upperBack: 4, abs: 3 } },
  combat: { fr: 'Boxe, arts martiaux', en: 'Boxing, martial arts', hc: [11, 27, 44], load: { frontDelts: 6, triceps: 4, obliques: 5, quads: 4, calves: 4 } },
  dance: { fr: 'Danse', en: 'Dancing', hc: [16], load: { calves: 5, quads: 4, glutes: 3 } },
  hiit: { fr: 'Fractionné, cross-training', en: 'HIIT, bootcamp', hc: [10, 36], load: { ...LEGS(6), chest: 4, frontDelts: 4, abs: 4 } },
  stairs: { fr: 'Escaliers', en: 'Stairs', hc: [68, 69], load: { quads: 7, glutes: 7, calves: 6 } },
  elliptical: { fr: 'Vélo elliptique', en: 'Elliptical', hc: [25], distance: true, load: { quads: 4, glutes: 3, hamstrings: 3 } },
  gymnastics: { fr: 'Gymnastique, callisthénie', en: 'Gymnastics, calisthenics', hc: [13, 34], load: { lats: 5, chest: 5, triceps: 5, frontDelts: 4, abs: 6 } },
  surf: { fr: 'Surf, voile, plongée', en: 'Surfing, sailing, diving', hc: [58, 59, 72], load: { frontDelts: 4, lats: 4, upperBack: 3, quads: 2 } },
  golf: { fr: 'Golf', en: 'Golf', hc: [32], load: { obliques: 2, calves: 1.5 } },
  yard: { fr: 'Travaux, jardin, déménagement', en: 'DIY, gardening, moving house', load: { lowerBack: 4, forearms: 4, glutes: 3, quads: 3, traps: 3 } },
  strength: { fr: 'Musculation (montre)', en: 'Strength (watch)', hc: [70, 81] },
  other: { fr: 'Autre sport', en: 'Other sport', hc: [0, 4, 14, 26, 31, 47, 65, 82] },
  sauna: { fr: 'Sauna, hammam', en: 'Sauna, steam room', recovery: true },
  massage: { fr: 'Massage', en: 'Massage', recovery: true },
  roller: { fr: 'Rouleau, pistolet de massage', en: 'Foam roller, massage gun', recovery: true },
  cold: { fr: 'Bain froid', en: 'Cold bath', recovery: true },
  stretch: { fr: 'Étirements, mobilité', en: 'Stretching, mobility', hc: [71], recovery: true },
  yoga: { fr: 'Yoga, Pilates', en: 'Yoga, Pilates', hc: [48, 83], recovery: true },
  breath: { fr: 'Respiration, méditation', en: 'Breathing, meditation', hc: [33], recovery: true },
  physio: { fr: 'Kiné, ostéo', en: 'Physio', recovery: true },
}
export const isRecovery = (type: string) => !!ACTIVITIES[type]?.recovery
/** Health Connect exercise type (a public constant of its library) to one of ours. */
const FROM_PHONE = new Map(Object.entries(ACTIVITIES).flatMap(([k, a]) => (a.hc ?? []).map(n => [n, k] as const)))
export const typeOfPhone = (n: number) => FROM_PHONE.get(n) ?? 'other'

export type Done = { id: string, date: string, type: string, name?: string | undefined, start?: string | undefined, end?: string | undefined, min: number, distanceM?: number | undefined, /** counted by the watch */ kcal?: number | undefined, hrAvg?: number | undefined, hrMax?: number | undefined, effort: Activity['effort'], note?: string | undefined, from: 'me' | 'phone', source?: string | undefined, healthId?: string | undefined }
const span = (start: string, min: number): [number, number] => [Date.parse(start), Date.parse(start) + min * 60000]
const overlap = (a: [number, number], b: [number, number]) => Math.max(0, Math.min(a[1], b[1]) - Math.max(a[0], b[0])) / Math.max(1, Math.min(a[1] - a[0], b[1] - b[0]))
/**
 * Everything done outside the gym, once each. What was typed wins over the phone. The phone's copy of a workout
 * logged here, and the same outing sent by two apps, are left out.
 */
export function allActivities(mine: Rec<'activity'>[], health: Rec<'health'>[], workouts: Workout[]): Done[] {
  const out: Done[] = [], fixed = new Set(mine.flatMap(a => a.data.healthId ?? [])), busy = new Map<string, [number, number][]>()
  const sent = new Map(health.flatMap(h => (h.data.activities ?? []).map(a => [a.id, a] as const)))
  const taken = (date: string, s: [number, number]) => (busy.get(date) ?? []).some(b => overlap(b, s) > 0.5), take = (date: string, s: [number, number]) => busy.set(date, [...(busy.get(date) ?? []), s])
  for (const w of workouts) if (w.start && Date.parse(w.start)) take(w.date, [Date.parse(w.start), w.end ? Date.parse(w.end) : Date.parse(w.start) + (w.durationSec ?? 3600) * 1000])
  for (const { id, data: a } of mine) {
    if (a.hidden) continue
    const s = a.start ? span(a.start, a.min) : null; if (s) take(a.date, s)
    const phone = a.healthId ? sent.get(a.healthId) : undefined
    out.push({ id, date: a.date, type: ACTIVITIES[a.type] ? a.type : 'other', name: a.name, start: a.start, end: s ? new Date(s[1]).toISOString() : undefined, min: a.min, distanceM: a.distanceM, kcal: phone?.kcal, hrAvg: phone?.hrAvg, hrMax: phone?.hrMax, effort: a.effort, note: a.note, healthId: a.healthId, from: 'me' })
  }
  for (const { id: date, data: h } of health) for (const a of [...h.activities ?? []].sort((x, y) => (Date.parse(y.end) - Date.parse(y.start)) - (Date.parse(x.end) - Date.parse(x.start)))) {
    const s: [number, number] = [Date.parse(a.start), Date.parse(a.end)], min = Math.round((s[1] - s[0]) / 60000), type = typeOfPhone(a.type)
    // Phones record every short walk to the shop: those are already in the steps.
    if (fixed.has(a.id) || !(min >= (type === 'walk' ? 15 : 3)) || taken(date, s)) continue
    take(date, s); out.push({ id: a.id, healthId: a.id, date, type, name: a.title || undefined, start: a.start, end: a.end, min, distanceM: a.distanceM || undefined, kcal: a.kcal || undefined, hrAvg: a.hrAvg, hrMax: a.hrMax, effort: 'medium', from: 'phone', source: a.source })
  }
  return out.sort((a, b) => a.date + (a.start ?? '') < b.date + (b.start ?? '') ? -1 : 1)
}
export const pace = (min: number, m: number | undefined) => m && m >= 100 ? min * 60 / (m / 1000) : null
const EFFORT = { easy: 0.6, medium: 1, hard: 1.5 }
export function activityLoad(a: Pick<Done, 'type' | 'min' | 'effort'>): Partial<Record<Muscle, number>> {
  const k = a.min / 60 * EFFORT[a.effort]
  return Object.fromEntries(Object.entries(ACTIVITIES[a.type]?.load ?? {}).map(([m, n]) => [m, Math.round(n * k * 10) / 10]))
}

/** Hard sets per muscle, where a set taken to its limit counts one and a half. */
function workoutLoad(w: Workout, of: (id: string) => Exercise | undefined): Partial<Record<Muscle, number>> {
  const out: Partial<Record<Muscle, number>> = {}
  for (const e of w.exercises) {
    const x = of(e.exerciseId), n = e.sets.filter(counts).reduce((a, s) => a + (s.rir === 0 || s.type === 'drop' || s.type === 'restpause' ? 1.5 : 1), 0); if (!x || !n) continue
    for (const m of x.primary) out[m] = (out[m] ?? 0) + n
    for (const m of x.secondary) out[m] = (out[m] ?? 0) + n / 2
  }
  return out
}
export type Fresh = { readyAt: string, hoursLeft: number, share: number, since: string, why: string[] }
/**
 * Hours before each muscle is ready again. One hard set adds 4 h to a base of 24 h, up to 96 h, and half of what was
 * still left from before is carried over. The order of magnitude follows Morán-Navarro et al., Eur J Appl Physiol
 * 117(12), 2017: one to two days, and 24 to 48 h more when sets go to failure. It stays an estimate.
 * Sauna, massage and the like never shorten it: they ease soreness, there is no solid proof they bring strength back sooner.
 */
export function freshness(workouts: Workout[], activities: Done[], of: (id: string) => Exercise | undefined, now: Date): Partial<Record<Muscle, Fresh>> {
  const t = now.getTime(), H = 3600000
  const events = [
    ...workouts.filter(w => !w.active).map(w => ({ at: endOf(w).getTime(), name: w.name, load: workoutLoad(w, of) })),
    ...activities.filter(a => !isRecovery(a.type)).map(a => ({ at: Date.parse(a.end ?? a.start ?? `${a.date}T18:00:00`), name: a.type, load: activityLoad(a) })),
  ].filter(e => e.at > t - 14 * 24 * H).map(e => ({ ...e, at: Math.min(e.at, t) })).sort((a, b) => a.at - b.at)
  const st: Partial<Record<Muscle, { from: number, ready: number, why: string[] }>> = {}
  for (const e of events) for (const [m, n] of Object.entries(e.load) as [Muscle, number][]) {
    // A stroll does not tire anyone.
    if (n < 1.5 || m === 'cardio') continue
    const old = st[m], left = Math.max(0, (old?.ready ?? 0) - e.at)
    st[m] = { from: e.at, ready: Math.max(old?.ready ?? 0, e.at + Math.min(96 * H, (24 + 4 * n) * H + left / 2)), why: [...(left ? old!.why : []), e.name].slice(-3) }
  }
  return Object.fromEntries((Object.entries(st) as [Muscle, NonNullable<typeof st['chest']>][]).filter(([, x]) => x.ready > t).map(([m, x]) => [m, { readyAt: new Date(x.ready).toISOString(), hoursLeft: Math.ceil((x.ready - t) / H), share: Math.round(Math.max(0, Math.min(1, (t - x.from) / (x.ready - x.from))) * 100) / 100, since: new Date(x.from).toISOString(), why: x.why }]))
}

export type CalendarDay = { workouts: { name: string }[], sports: Done[], recovery: Done[], paused: boolean }
/** What a month view needs: workouts, sports, recovery sessions and excused days, by date. */
export function calendar(o: { workouts: Workout[], activities: Done[], pauses: { from: string, to: string }[] }, days: string[]): Map<string, CalendarDay> {
  const m = new Map(days.map(d => [d, { workouts: [], sports: [], recovery: [], paused: o.pauses.some(p => p.from <= d && d <= p.to) } as CalendarDay]))
  for (const w of o.workouts) if (!w.active) m.get(w.date)?.workouts.push({ name: w.name })
  for (const a of o.activities) m.get(a.date)?.[isRecovery(a.type) ? 'recovery' : 'sports'].push(a)
  return m
}
