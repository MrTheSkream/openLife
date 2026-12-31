// Week streak, points, monthly challenges and trophies. All of it is worked out from the log, so nothing can drift.
import type { Challenge, DiaryEntry, Exercise, HealthDay, Muscle, Pause, Profile, Rec, Workout } from './schema.ts'
import { isRecovery, type Done } from './activities.ts'
import { addDays, daysBetween, startOfWeek } from './dates.ts'
import { BIG_LIFTS, liftHistory, oneEach, recordLog, strengthLevel, type BigLift, type RecordHit } from './progress.ts'
import { nightOf } from './summary.ts'
import { bodyOn } from './bodyload.ts'
import { byDate, counts, muscleSets, volumeOf } from './training.ts'
import type { Point } from './nutrition.ts'

export type Log = {
  profile: Profile, today: string, workouts: Workout[], activities: Done[], pauses: Pause[], health: Rec<'health'>[],
  diary: Rec<'diary'>[], challenges: Challenge[], trend: Point[], of: (id: string) => Exercise | undefined,
}
export type WeekState = 'done' | 'excused' | 'frozen' | 'missed' | 'running'
export type Streak = { weeks: number, best: number, freezes: number, nextFreezeIn: number, goal: number, doneThisWeek: number, excusedNow: boolean, history: { week: string, state: WeekState, n: number }[] }
export const FREEZE_EVERY = 4, FREEZE_MAX = 2
/**
 * Weeks in a row that met the goal. Four of them earn a freeze (two at most in stock), spent by itself on a week that
 * would break the streak. A week with three excused days or more is skipped. The running week never breaks anything.
 */
export function streak(o: Pick<Log, 'profile' | 'today' | 'workouts' | 'activities' | 'pauses'>): Streak {
  const ws = o.profile.weekStart, goal = o.profile.weekGoal ?? 1, n = new Map<string, number>(), plus = (d: string) => { const k = startOfWeek(d, ws); n.set(k, (n.get(k) ?? 0) + 1) }
  for (const w of o.workouts) if (!w.active && w.date <= o.today) plus(w.date)
  if (o.profile.weekSports) for (const a of o.activities) if (!isRecovery(a.type) && a.min >= 20 && a.date <= o.today) plus(a.date)
  const excused = (week: string) => { const days = new Set<string>(); for (const p of o.pauses) for (let i = 0; i < 7; i++) { const d = addDays(week, i); if (p.from <= d && d <= p.to) days.add(d) } return days.size >= 3 }
  const now = startOfWeek(o.today, ws), first = [...n.keys()].sort()[0] ?? now, history: Streak['history'] = []
  let weeks = 0, best = 0, freezes = 0, run = 0
  for (let w = first; w <= now; w = addDays(w, 7)) {
    const c = n.get(w) ?? 0; let state: WeekState
    if (c >= goal) { state = 'done'; weeks++; if (++run % FREEZE_EVERY === 0) freezes = Math.min(FREEZE_MAX, freezes + 1) }
    else if (w === now) state = excused(w) ? 'excused' : 'running'
    else if (excused(w)) state = 'excused'
    else if (weeks && freezes) { state = 'frozen'; freezes-- }
    else { state = 'missed'; weeks = 0; run = 0; freezes = 0 }
    best = Math.max(best, weeks); history.push({ week: w, state, n: c })
  }
  return { weeks, best, freezes, nextFreezeIn: FREEZE_EVERY - run % FREEZE_EVERY, goal, doneThisWeek: n.get(now) ?? 0, excusedNow: excused(now), history }
}

export const fullDays = (diary: Rec<'diary'>[]): Set<string> => { const m = new Map<string, number>(); for (const { data: e } of diary as { data: DiaryEntry }[]) if (!e.planned) m.set(e.date, (m.get(e.date) ?? 0) + (e.nutrients.energy ?? 0)); return new Set([...m].filter(([, k]) => k >= 500).map(([d]) => d)) }
const goodNights = (health: Rec<'health'>[], goal: number) => health.filter(h => (nightOf(h.data as HealthDay)?.min ?? 0) >= goal).map(h => h.id)

export const CHALLENGES = ['workouts', 'volume', 'sportMin', 'steps', 'nights', 'foodDays'] as const
export type What = typeof CHALLENGES[number]
export function measure(l: Log, what: What, from: string, to: string): number {
  const inside = (d: string) => d >= from && d <= to
  switch (what) {
    case 'workouts': return l.workouts.filter(w => !w.active && inside(w.date)).length
    case 'volume': return l.workouts.filter(w => !w.active && inside(w.date)).reduce((a, w) => a + volumeOf(w), 0)
    case 'sportMin': return l.activities.filter(a => !isRecovery(a.type) && inside(a.date)).reduce((a, x) => a + x.min, 0)
    case 'steps': return l.health.filter(h => inside(h.id)).reduce((a, h) => a + (h.data.steps ?? 0), 0)
    case 'nights': return goodNights(l.health, l.profile.sleepGoalMin).filter(inside).length
    case 'foodDays': return [...fullDays(l.diary)].filter(inside).length
  }
}
const STEP: Record<What, number> = { workouts: 1, volume: 1000, sportMin: 30, steps: 10000, nights: 1, foodDays: 1 }
export const monthEnd = (month: string) => addDays(`${addDays(`${month}-28`, 5).slice(0, 7)}-01`, -1)
const prevMonth = (month: string) => addDays(`${month}-01`, -1).slice(0, 7)
/** A tenth more than the usual month, from the three months before. Nothing is suggested without a past. */
export function suggested(l: Log, what: What, month: string): number | null {
  const past: number[] = []; for (let i = 0, m = prevMonth(month); i < 3; i++, m = prevMonth(m)) { const v = measure(l, what, `${m}-01`, monthEnd(m)); if (v > 0) past.push(v) }
  if (!past.length) return null
  const days = +monthEnd(month).slice(8), v = Math.ceil(past.reduce((a, b) => a + b, 0) / past.length * 1.1 / STEP[what]) * STEP[what]
  return what === 'nights' || what === 'foodDays' ? Math.min(days, v) : what === 'workouts' ? Math.min(26, v) : v
}
export type Goal = { what: What, target: number, value: number, own: boolean, done: boolean }
export function challenges(l: Log, month: string): Goal[] {
  const to = monthEnd(month), end = to < l.today ? to : l.today, own = new Map(l.challenges.filter(c => c.month === month).map(c => [c.what, c.target]))
  const auto = CHALLENGES.filter(w => !own.has(w)).flatMap(w => { const t = suggested(l, w, month); return t ? [[w, t] as const] : [] })
  // Three at most by default: one in the gym, one that moves, one habit.
  const pick = [['workouts', 'volume'], ['sportMin', 'steps'], ['nights', 'foodDays']].flatMap(g => g.some(w => own.get(w)) ? [] : auto.filter(([w]) => g.includes(w)).slice(0, 1))
  return CHALLENGES.flatMap(w => { const t = own.get(w) ?? pick.find(p => p[0] === w)?.[1]; if (!t) return []; const value = measure(l, w, `${month}-01`, end); return [{ what: w, target: t, value, own: own.has(w), done: value >= t }] })
}

/** What earns points. One workout and one sport a day at most, so that piling up brings nothing. */
export const POINTS = { workout: 100, sport: 50, recovery: 10, record: 25, week: 50, night: 10, steps: 10, food: 10 } as const
export type Points = { total: number, level: number, into: number, need: number, by: Record<keyof typeof POINTS, number> }
/** Level n asks for 500 more points than the one before: 500, then 1,000, then 1,500… */
export function points(l: Log, s: Streak, hits: RecordHit[]): Points {
  const days = (x: string[]) => new Set(x.filter(d => d <= l.today)).size, sessions = new Map<number, number>()
  for (const h of hits) sessions.set(h.index, Math.min(4, (sessions.get(h.index) ?? 0) + 1))
  const n = {
    workout: days(l.workouts.filter(w => !w.active).map(w => w.date)), sport: days(l.activities.filter(a => !isRecovery(a.type) && a.min >= 20).map(a => a.date)), recovery: days(l.activities.filter(a => isRecovery(a.type)).map(a => a.date)),
    record: [...sessions.values()].reduce((a, b) => a + b, 0), week: s.history.filter(h => h.state === 'done').length, night: goodNights(l.health, l.profile.sleepGoalMin).length, steps: l.health.filter(h => l.profile.stepsGoal > 0 && (h.data.steps ?? 0) >= l.profile.stepsGoal).length, food: fullDays(l.diary).size,
  }
  const by = Object.fromEntries((Object.keys(POINTS) as (keyof typeof POINTS)[]).map(k => [k, n[k] * POINTS[k]])) as Points['by'], total = Object.values(by).reduce((a, b) => a + b, 0)
  const done = Math.floor((Math.sqrt(1 + 8 * total / 500) - 1) / 2), floor = 250 * done * (done + 1)
  return { total, level: done + 1, into: total - floor, need: 500 * (done + 1), by }
}

export const TROPHIES = {
  workouts: [1, 10, 25, 50, 100, 250, 500, 1000], weeks: [4, 12, 26, 52, 104], tonnes: [1, 10, 50, 100, 250, 500, 1000], records: [1, 10, 50, 100, 250], run: [5, 10, 21.1, 42.2], sportHours: [10, 50, 100, 250],
  steps: [10000, 20000, 30000], nights: [7, 14, 30], foodDays: [7, 30, 100, 365], pullUps: [1, 5, 10, 15, 20], pushUps: [10, 20, 30, 50], bench: [0.5, 1, 1.5], squat: [1, 1.5, 2], deadlift: [1, 1.5, 2, 2.5], strength: [2, 3, 4, 5], muscles: [1], comeback: [1], sports: [3, 6, 10],
} as const
export type TrophyId = keyof typeof TROPHIES
export type Trophy = { id: TrophyId, tier: number, need: number, date: string | null, value: number }
const PULL_UPS = ['pull-up', 'chin-up', 'pull-up-neutral'], PUSH_UPS = ['push-up', 'push-up-decline', 'push-up-diamond', 'push-up-wide']
const MAP: Muscle[] = ['chest', 'frontDelts', 'sideDelts', 'rearDelts', 'triceps', 'biceps', 'lats', 'upperBack', 'abs', 'glutes', 'quads', 'hamstrings', 'calves']
/** Every trophy with the day it was won, or how far along it is. */
export function trophies(l: Log, s: Streak, hits: RecordHit[]): Trophy[] {
  const won = new Map<string, string>(), top = new Map<TrophyId, number>()
  const reach = (id: TrophyId, value: number, date: string) => { if (value > (top.get(id) ?? 0)) top.set(id, value); for (const need of TROPHIES[id]) if (value >= need && (won.get(`${id}-${need}`) ?? '9') > date) won.set(`${id}-${need}`, date) }
  const done = l.workouts.filter(w => !w.active).sort(byDate); let kg = 0, last: string | null = null
  done.forEach((w, i) => {
    reach('workouts', i + 1, w.date); reach('tonnes', (kg += volumeOf(w)) / 1000, w.date)
    if (last && daysBetween(last, w.date) >= 21) reach('comeback', 1, w.date)
    last = w.date
    for (const e of w.exercises) for (const x of e.sets) if (counts(x) && !x.assisted) { if (PULL_UPS.includes(e.exerciseId)) reach('pullUps', x.reps ?? 0, w.date); if (PUSH_UPS.includes(e.exerciseId)) reach('pushUps', x.reps ?? 0, w.date) }
  })
  let run = 0; for (const h of s.history) { if (h.state === 'done') reach('weeks', ++run, addDays(h.week, 6) < l.today ? addDays(h.week, 6) : l.today); else if (h.state === 'missed') run = 0 }
  hits.forEach((h, i) => reach('records', i + 1, h.date))
  let hours = 0; const kinds = new Set<string>()
  for (const a of l.activities) { if (isRecovery(a.type)) continue; reach('sportHours', (hours += a.min) / 60, a.date); reach('sports', kinds.add(a.type).size, a.date); if (a.type === 'run') reach('run', (a.distanceM ?? 0) / 1000, a.date) }
  for (const h of l.health) reach('steps', h.data.steps ?? 0, h.id)
  let nights = 0, before = ''; for (const d of goodNights(l.health, l.profile.sleepGoalMin).sort()) { nights = before && addDays(before, 1) === d ? nights + 1 : 1; before = d; reach('nights', nights, d) }
  ;[...fullDays(l.diary)].sort().forEach((d, i) => reach('foodDays', i + 1, d))
  for (const k of Object.keys(BIG_LIFTS) as BigLift[]) for (const id of BIG_LIFTS[k]) for (const x of liftHistory(id, done, l.trend, l.profile.oneRm)) {
    // Body weight trophies ask for a load really lifted, not an estimate.
    const lifted = Math.max(0, ...done.filter(w => w.date === x.date).flatMap(w => w.exercises.filter(e => e.exerciseId === id).flatMap(e => e.sets.filter(y => counts(y) && !y.assisted && (y.reps ?? 0) >= 1).map(y => y.kg ?? 0)))), body = bodyOn(l.trend, x.date)
    if (body) { reach(k, Math.floor(lifted / body * 100) / 100, x.date); reach('strength', strengthLevel(k, l.profile.sex, body, x.kg).level, x.date) }
  }
  const weeks = new Map<string, Workout[]>(); for (const w of done) { const k = startOfWeek(w.date, l.profile.weekStart); weeks.set(k, [...weeks.get(k) ?? [], w]) }
  for (const [k, ws] of [...weeks].sort((a, b) => a[0] < b[0] ? -1 : 1)) { const m = muscleSets(ws, l.of, k, addDays(k, 6)); if (MAP.every(x => (m[x] ?? 0) > 0)) { reach('muscles', 1, ws.at(-1)!.date); break } }
  return (Object.keys(TROPHIES) as TrophyId[]).flatMap(id => TROPHIES[id].map((need, tier) => ({ id, tier, need, date: won.get(`${id}-${need}`) ?? null, value: top.get(id) ?? 0 })))
}
export function motivation(l: Log) {
  const s = streak(l), hits = oneEach(recordLog(l.workouts, l.profile.oneRm, l.profile.recordsFrom))
  return { streak: s, hits, points: points(l, s, hits), trophies: trophies(l, s, hits), challenges: challenges(l, l.today.slice(0, 7)) }
}
