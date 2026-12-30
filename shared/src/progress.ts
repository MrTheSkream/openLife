// Strength: how much, compared with what, and how it moves. Every formula names where it was published.
import type { DoneSet, Exercise, Gym, Muscle, Profile, Workout } from './schema.ts'
import { addDays, startOfWeek } from './dates.ts'
import { bestOf, byDate, counts, emptyBar, muscleSets, oneRm, sessionsOf, setsOf, stepOf, volumeOf, type Best, type Formula } from './training.ts'
import type { Point } from './nutrition.ts'

const round = (n: number, d = 1) => Math.round(n * 10 ** d) / 10 ** d
type Sex = Profile['sex']

/**
 * One-rep max formulas, as collected by LeSuer et al., "The accuracy of prediction equations for estimating
 * 1-RM performance in the bench press, squat, and deadlift", J Strength Cond Res 11(4), 1997.
 */
export const RM_FORMULAS = {
  epley: (kg: number, r: number) => kg * (1 + r / 30), // Epley 1985
  brzycki: (kg: number, r: number) => kg * 36 / (37 - r), // Brzycki 1993
  lombardi: (kg: number, r: number) => kg * r ** 0.1, // Lombardi 1989
  mayhew: (kg: number, r: number) => 100 * kg / (52.2 + 41.9 * Math.exp(-0.055 * r)), // Mayhew et al. 1992
  oconner: (kg: number, r: number) => kg * (1 + 0.025 * r), // O'Conner et al. 1989
  wathan: (kg: number, r: number) => 100 * kg / (48.8 + 53.8 * Math.exp(-0.075 * r)), // Wathan 1994
}
export type Range = { low: number, high: number, value: number }
/** What the six formulas say about one set: they agree on heavy sets and drift apart on long ones. */
export function rmRange(kg: number, reps: number, formula: Formula = 'epley'): Range | null {
  const value = oneRm(kg, reps, formula)
  if (value == null) return null
  if (reps === 1) return { low: kg, high: kg, value }
  const all = Object.values(RM_FORMULAS).map(f => f(kg, reps))
  return { low: round(Math.min(...all)), high: round(Math.max(...all)), value }
}
/** Load that can be lifted `reps` times, by the same formula backwards. */
export function loadFor(max: number, reps: number, formula: Formula = 'epley'): number {
  if (reps <= 1) return max
  return formula === 'brzycki' ? max * (37 - Math.min(36, reps)) / 36 : formula === 'lombardi' ? max / reps ** 0.1 : max / (1 + reps / 30)
}
/** RPE counts the reps left in the tank (Zourdos et al., J Strength Cond Res 30(1), 2016): 8 leaves 2. */
export const loadAtRpe = (max: number, reps: number, rpe: number, formula: Formula = 'epley') => loadFor(max, reps + (10 - rpe), formula)

export type BarKind = 'barbell' | 'dumbbell' | 'other'
/** The load the person can really set up, nearest to `kg`. Without a gym, steps of 2.5 kg or 5 lb. */
export function nearestLoad(kg: number, gym: Gym | undefined, kind: BarKind = 'barbell'): number {
  const near = (l: number[]) => l.reduce((b, x) => Math.abs(x - kg) < Math.abs(b - kg) - 1e-9 ? x : b, l[0]!)
  if (kind === 'dumbbell' && gym?.dumbbells.length) return near(gym.dumbbells)
  if (kind === 'barbell' && gym?.plates.length) {
    // Every weight one side can hold, in tenths of a gram so that sums stay exact, plates in pounds too.
    let sums = new Set([0]); const most = Math.max(0, kg) * 1e4
    for (const p of gym.plates) { const g = Math.round(p.kg * 1e4), next = new Set(sums); for (const s of sums) for (let n = 1; n <= p.pairs; n++) { if (2 * (s + g * (n - 1)) > most) break; next.add(s + g * n) } sums = next }
    return round(near([...sums].sort((a, b) => a - b).map(s => gym.barKg + 2 * s / 1e4)), 4)
  }
  const least = kind === 'barbell' ? gym?.barKg ?? emptyBar() : 0
  return Math.max(least, round(Math.round(kg / stepOf()) * stepOf(), 4))
}

const poly = (x: number, c: number[]) => c.reduceRight((a, k) => a * x + k, 0)
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n))
/** DOTS, Bundesverband Deutscher Kraftdreikämpfer (Tim Konertz, 2019). */
export function dots(sex: Sex, bodyKg: number, totalKg: number): number {
  const c = sex === 'female' ? [-57.96288, 13.6175032, -0.1126655495, 0.0005158568, -0.0000010706] : [-307.75076, 24.0900756, -0.1918759221, 0.0007391293, -0.000001093]
  return round(totalKg * 500 / poly(clamp(bodyKg, 40, sex === 'female' ? 150 : 210), c), 2)
}
/** The Wilks formula of 1994 (Robert Wilks), the one most records were compared with. */
export function wilks(sex: Sex, bodyKg: number, totalKg: number): number {
  const f = sex === 'female', c = f ? [594.31747775582, -27.23842536447, 0.82112226871, -0.00930733913, 0.00004731582, -0.00000009054] : [-216.0475144, 16.2606339, -0.002388645, -0.00113732, 7.01863e-6, -1.291e-8]
  return round(totalKg * 500 / poly(f ? clamp(bodyKg, 26.51, 154.53) : clamp(bodyKg, 40, 201.9), c), 2)
}
/** IPF GL points, "IPF GL Coefficients-2020", International Powerlifting Federation, without equipment. */
const GL = { total: { male: [1199.72839, 1025.18162, 0.00921], female: [610.32796, 1045.59282, 0.03048] }, bench: { male: [320.98041, 281.40258, 0.01008], female: [142.40398, 442.52671, 0.04724] } } as const
const glKg = (event: keyof typeof GL, sex: Sex, bodyKg: number) => { const [a, b, c] = GL[event][sex === 'female' ? 'female' : 'male'], x = Math.max(35, bodyKg); return a - b * Math.exp(-c * x) }
export const ipfGl = (sex: Sex, bodyKg: number, kg: number, event: keyof typeof GL = 'total') => round(kg * 100 / glKg(event, sex, bodyKg), 2)

export const bmi = (kg: number, heightCm: number) => round(kg / (heightCm / 100) ** 2)
/** Fat-free mass index and its value brought to 1.80 m: Kouri et al., Clin J Sport Med 5(4), 1995. */
export function ffmi(kg: number, heightCm: number, fatPct: number): { lean: number, ffmi: number, at180: number } {
  const m = heightCm / 100, lean = kg * (1 - fatPct / 100), v = lean / m ** 2
  return { lean: round(lean), ffmi: round(v), at180: round(v + 6.3 * (1.8 - m)) }
}

/**
 * Strength levels. No table is copied: the yardstick is worked out from two published sources.
 * 1. The total worth 100 IPF GL points at this body weight, a little under what the best score at world championships.
 * 2. That total is shared between the three lifts as in van den Hoek et al., "Normative data for the squat, bench
 *    press and deadlift exercises in powerlifting", J Sci Med Sport 27(10), 2024 (90th percentile, 18 to 35 years:
 *    2.83, 1.95 and 3.25 times body weight for men, 2.26, 1.35 and 2.66 for women).
 * The level is the share of that yardstick, cut in even steps of 15 %. The steps are our choice.
 */
export const BIG_LIFTS = { squat: ['squat'], bench: ['bench-press'], deadlift: ['deadlift', 'sumo-deadlift'] } as const
export type BigLift = keyof typeof BIG_LIFTS
const SHARE = { male: { squat: 2.83, bench: 1.95, deadlift: 3.25 }, female: { squat: 2.26, bench: 1.35, deadlift: 2.66 } }
export const LEVELS = [0, 0.25, 0.4, 0.55, 0.7, 0.85] as const
export const bigLiftOf = (exerciseId: string) => (Object.keys(BIG_LIFTS) as BigLift[]).find(k => (BIG_LIFTS[k] as readonly string[]).includes(exerciseId))
export function yardstick(lift: BigLift, sex: Sex, bodyKg: number): number {
  const one = (s: 'male' | 'female') => glKg('total', s, bodyKg) * SHARE[s][lift] / (SHARE[s].squat + SHARE[s].bench + SHARE[s].deadlift)
  return sex === 'other' ? (one('male') + one('female')) / 2 : one(sex)
}
export type Level = { level: number, share: number, yardstick: number, next: number | null }
export function strengthLevel(lift: BigLift, sex: Sex, bodyKg: number, kg: number): Level {
  const y = yardstick(lift, sex, bodyKg), share = kg / y, level = LEVELS.findLastIndex(x => share >= x), up = LEVELS[level + 1]
  return { level: Math.max(0, level), share: round(share, 3), yardstick: round(y), next: up == null ? null : round(up * y) }
}

/** Body weight on a day: the trend up to then, or the first weigh-in when it came at most a month later. */
export function bodyOn(trend: Point[], date: string): number | null {
  const before = trend.findLast(p => p.date <= date)
  if (before) return before.date >= addDays(date, -90) ? before.kg : null
  return trend[0] && trend[0].date <= addDays(date, 30) ? trend[0].kg : null
}
export type LiftPoint = { date: string, kg: number, set: DoneSet, body: number | null }
/** Best estimated max of each session. */
export function liftHistory(exerciseId: string, workouts: Workout[], trend: Point[], f: Formula): LiftPoint[] {
  return sessionsOf(exerciseId, workouts).flatMap(s => {
    let best: LiftPoint | null = null
    for (const x of s.sets) { const v = counts(x) && !x.assisted ? oneRm(x.kg ?? 0, x.reps ?? 0, f) : null; if (v && v > (best?.kg ?? 0)) best = { date: s.date, kg: v, set: x, body: bodyOn(trend, s.date) } }
    return best ? [best] : []
  })
}
export type Lift = { exerciseId: string, best: LiftPoint, now: LiftPoint, range: Range, change: number | null, sessions: number, pinned: boolean, lift?: BigLift, level?: Level }
/** Pinned lifts first, then the ones trained most in the last six months. */
export function lifts(o: { workouts: Workout[], trend: Point[], profile: Profile, today: string, max?: number }): Lift[] {
  const n = new Map<string, number>(), pins = o.profile.pins ?? [], since = addDays(o.today, -182)
  for (const w of o.workouts) for (const e of w.exercises) if (e.sets.some(s => counts(s) && s.kg && s.reps && !s.assisted)) n.set(e.exerciseId, (n.get(e.exerciseId) ?? 0) + (w.date >= since ? 1 : 0.01))
  const ids = [...pins.filter(id => n.has(id)), ...[...n].filter(([id]) => !pins.includes(id)).sort((a, b) => b[1] - a[1]).map(([id]) => id)].slice(0, Math.max(o.max ?? 10, pins.length))
  return ids.flatMap(id => {
    const h = liftHistory(id, o.workouts, o.trend, o.profile.oneRm), best = h.reduce<LiftPoint | null>((b, x) => !b || x.kg >= b.kg ? x : b, null), now = h.at(-1)
    if (!best || !now) return []
    const lift = bigLiftOf(id), before = h.findLast(x => x.date <= addDays(o.today, -28)), recent = h.filter(x => x.date > addDays(o.today, -28))
    return [{ exerciseId: id, best, now, range: rmRange(best.set.kg!, best.set.reps!, o.profile.oneRm)!, sessions: h.length, pinned: pins.includes(id), change: before && recent.length ? round(Math.max(...recent.map(x => x.kg)) - before.kg) : null, ...(lift ? { lift, ...(best.body ? { level: strengthLevel(lift, o.profile.sex, best.body, best.kg) } : {}) } : {}) }]
  })
}
/** Best squat, bench and deadlift of the last `days` days, for a total and its points. */
export function total(o: { workouts: Workout[], trend: Point[], profile: Profile, today: string, days?: number }) {
  const from = addDays(o.today, -(o.days ?? 182)), out: Partial<Record<BigLift, LiftPoint & { exerciseId: string }>> = {}
  for (const k of Object.keys(BIG_LIFTS) as BigLift[]) for (const id of BIG_LIFTS[k]) for (const x of liftHistory(id, o.workouts, o.trend, o.profile.oneRm)) if (x.date >= from && x.kg > (out[k]?.kg ?? 0)) out[k] = { ...x, exerciseId: id }
  const all = out.squat && out.bench && out.deadlift ? round(out.squat.kg + out.bench.kg + out.deadlift.kg) : null
  return { best: out, total: all, body: o.trend.at(-1)?.kg ?? null }
}
/** Each lift against its own yardstick, so that a squat and a bench press can be compared. */
export function liftBalance(t: ReturnType<typeof total>, sex: Sex): { lift: BigLift, kg: number, share: number, behind: boolean }[] {
  const l = (Object.keys(t.best) as BigLift[]).flatMap(k => { const x = t.best[k]!; return x.body ? [{ lift: k, kg: x.kg, share: round(x.kg / yardstick(k, sex, x.body), 3) }] : [] })
  const top = Math.max(0, ...l.map(x => x.share))
  return l.length < 2 ? [] : l.map(x => ({ ...x, behind: x.share < top * 0.8 }))
}

/** Opposite sides of the body, in hard sets. A pair is only judged once it has enough sets to mean something. */
const PAIRS: { id: string, a: Muscle[], b: Muscle[] }[] = [
  { id: 'pushPull', a: ['chest', 'frontDelts', 'triceps'], b: ['lats', 'upperBack', 'rearDelts', 'biceps'] },
  { id: 'chestBack', a: ['chest'], b: ['lats', 'upperBack'] },
  { id: 'frontRear', a: ['frontDelts'], b: ['rearDelts'] },
  { id: 'armPair', a: ['biceps'], b: ['triceps'] },
  { id: 'thighs', a: ['quads'], b: ['hamstrings'] },
  { id: 'trunk', a: ['abs', 'obliques'], b: ['lowerBack'] },
  { id: 'upperLower', a: ['chest', 'frontDelts', 'sideDelts', 'rearDelts', 'triceps', 'biceps', 'lats', 'upperBack', 'traps'], b: ['quads', 'hamstrings', 'glutes', 'adductors', 'abductors', 'calves'] },
]
export type Balance = { id: string, a: number, b: number, share: number, lean: 'a' | 'b' | null }
export function muscleBalance(workouts: Workout[], of: (id: string) => Exercise | undefined, from: string, to: string): Balance[] {
  const s = muscleSets(workouts, of, from, to), add = (l: Muscle[]) => l.reduce((a, m) => a + (s[m] ?? 0), 0)
  return PAIRS.map(p => { const a = add(p.a), b = add(p.b), n = a + b, share = n ? a / n : 0.5; return { id: p.id, a, b, share: round(share, 3), lean: n < 12 ? null : share > 2 / 3 ? 'a' as const : share < 1 / 3 ? 'b' as const : null } }).filter(p => p.a + p.b > 0)
}

export type WeekLoad = { week: string, workouts: number, sets: number, volume: number, min: number, rir: number | null, rirSets: number, hard: number }
/** Week by week. `keep` narrows it to one muscle or one exercise. Effort only counts sets where it was written down. */
export function weeklyLoad(workouts: Workout[], today: string, weeks: number, weekStart: 0 | 1 = 1, keep?: (exerciseId: string) => number): WeekLoad[] {
  const first = addDays(startOfWeek(today, weekStart), -7 * (weeks - 1)), out = Array.from({ length: weeks }, (_, i): WeekLoad => ({ week: addDays(first, 7 * i), workouts: 0, sets: 0, volume: 0, min: 0, rir: null, rirSets: 0, hard: 0 })), by = new Map(out.map(x => [x.week, x])), sum = new Map<string, number>()
  for (const w of workouts) {
    const x = by.get(startOfWeek(w.date, weekStart)); if (!x || w.active) continue
    const used = keep ? { ...w, exercises: w.exercises.filter(e => keep(e.exerciseId) > 0) } : w; if (!used.exercises.length) continue
    x.workouts++; x.min += Math.round((w.durationSec ?? 0) / 60); x.volume += volumeOf(used)
    x.sets += keep ? used.exercises.reduce((a, e) => a + e.sets.filter(counts).length * keep(e.exerciseId), 0) : setsOf(used)
    for (const e of used.exercises) for (const s of e.sets) if (counts(s) && s.rir != null) { sum.set(x.week, (sum.get(x.week) ?? 0) + s.rir); x.rirSets++; if (s.rir <= 1) x.hard++ }
  }
  for (const x of out) if (x.rirSets) x.rir = round(sum.get(x.week)! / x.rirSets)
  return out
}

export type RecordHit = { date: string, index: number, exerciseId: string, name: string, what: Exclude<keyof Best, 'volume'>, value: number, was: number }
/** Every record, in one walk through the history. A first session sets no record. `index` is the workout's place in time. */
export function recordLog(workouts: Workout[], f: Formula = 'epley'): RecordHit[] {
  const best = new Map<string, Best>(), out: RecordHit[] = []
  workouts.filter(w => !w.active).sort(byDate).forEach((w, index) => {
    for (const e of w.exercises) {
      if (!e.sets.some(counts)) continue
      const now = bestOf(e.sets, f), old = best.get(e.exerciseId); delete now.volume
      if (old) for (const k of Object.keys(now) as RecordHit['what'][]) if (old[k] != null && now[k]! > old[k]!) out.push({ date: w.date, index, exerciseId: e.exerciseId, name: e.name, what: k, value: now[k]!, was: old[k]! })
      best.set(e.exerciseId, { ...old, ...Object.fromEntries(Object.entries(now).filter(([k, v]) => v > (old?.[k as 'kg'] ?? 0))) })
    }
  })
  return out
}
/** One record an exercise and a workout: a heavier set also lifts the estimate, that is still one achievement. A load really lifted comes before an estimate. */
export function oneEach(hits: RecordHit[]): RecordHit[] {
  const rank = ['kg', 'reps', 'e1rm', 'sec', 'distanceM'], m = new Map<string, RecordHit>()
  for (const h of hits) { const k = `${h.index}/${h.exerciseId}`, old = m.get(k); if (!old || rank.indexOf(h.what) < rank.indexOf(old.what)) m.set(k, h) }
  return [...m.values()]
}
