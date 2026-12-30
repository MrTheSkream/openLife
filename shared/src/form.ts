// How someone feels and sleeps, next to how their workouts really went. It says nothing until the numbers do.
import type { DataOf, HealthDay, Rec, Workout } from './schema.ts'
import { addDays } from './dates.ts'
import { nightOf } from './summary.ts'
import { bestOf, byDate, counts, inUnitOf, stepOf, type Formula } from './training.ts'

type DayNote = DataOf<'dayNote'>
export const FACTORS = ['sleep', 'sleepFeel', 'energy', 'soreness', 'stress'] as const
export type Factor = typeof FACTORS[number]
export type FormRow = { date: string, score: number } & Partial<Record<Factor, number>>
const mean = (l: number[]) => l.reduce((a, b) => a + b, 0) / l.length
const median = (l: number[]) => { const s = [...l].sort((a, b) => a - b), n = s.length; return n % 2 ? s[(n - 1) / 2]! : (s[n / 2 - 1]! + s[n / 2]!) / 2 }

/**
 * How a workout went, in %, against the person's own last sessions of the same exercises: the best estimated max (or
 * reps, or time) over the average of up to five sessions before. It takes two exercises done three times already.
 */
export function workoutScores(workouts: Workout[], f: Formula = 'epley'): { date: string, score: number }[] {
  const past = new Map<string, number[]>(), out: { date: string, score: number }[] = []
  for (const w of workouts.filter(x => !x.active).sort(byDate)) {
    const l: number[] = []
    for (const e of w.exercises) {
      if (!e.sets.some(counts)) continue
      const b = bestOf(e.sets, f), v = b.e1rm ?? b.reps ?? b.sec, k = `${e.exerciseId}/${b.e1rm ? 'kg' : b.reps ? 'reps' : 'sec'}`; if (!v) continue
      const p = past.get(k) ?? []; if (p.length >= 3) l.push((v / mean(p.slice(-5)) - 1) * 100)
      past.set(k, [...p, v])
    }
    if (l.length >= 2) out.push({ date: w.date, score: mean(l) })
  }
  return out
}
export function formRows(workouts: Workout[], notes: Rec<'dayNote'>[], health: Rec<'health'>[], f: Formula = 'epley'): FormRow[] {
  const n = new Map(notes.map(x => [x.id, x.data as DayNote])), h = new Map(health.map(x => [x.id, x.data as HealthDay]))
  return workoutScores(workouts, f).map(s => { const d = n.get(s.date), sleep = nightOf(h.get(s.date))?.min; return { ...s, ...(sleep ? { sleep } : {}), ...Object.fromEntries((['sleepFeel', 'energy', 'soreness', 'stress'] as const).flatMap(k => d?.[k] != null ? [[k, d[k]]] : [])) } })
}

/** The same numbers always give the same answer: the draw is seeded. */
function rng(seed: number) { return () => { seed = seed + 0x6d2b79f5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } }
/** Chance that a gap this wide between two groups comes from luck alone: the values are dealt again 4,000 times. */
export function permutationP(a: number[], b: number[], rounds = 4000): number {
  const all = [...a, ...b], real = Math.abs(mean(a) - mean(b)), next = rng(all.length * 7919); let hit = 0
  for (let r = 0; r < rounds; r++) {
    for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [all[i], all[j]] = [all[j]!, all[i]!] }
    if (Math.abs(mean(all.slice(0, a.length)) - mean(all.slice(a.length))) >= real - 1e-12) hit++
  }
  return (hit + 1) / (rounds + 1)
}
export const NEED = 16, SIDE = 6
export type Link = { factor: Factor, n: number, state: 'few' | 'none' | 'link', cut?: number, high?: number, low?: number, nHigh?: number, nLow?: number, gap?: number, p?: number }
/**
 * Days above and below the person's own middle value, compared. A link is only called one with 16 workouts, 6 on each
 * side, a gap of 1 % or more, and less than 5 chances in 100 of being luck once every question asked is counted (Holm).
 */
export function findLinks(rows: FormRow[]): Link[] {
  const l = FACTORS.map((factor): Link => {
    const x = rows.filter(r => r[factor] != null), n = x.length; if (n < NEED) return { factor, n, state: 'few' }
    const v = x.map(r => r[factor]!), m = median(v)
    // On a 1 to 5 scale many days share the middle value, so it goes to the side that keeps the groups most even.
    const over = v.filter(y => y > m).length, atLeast = v.filter(y => y >= m).length, strict = Math.abs(n - 2 * over) <= Math.abs(n - 2 * atLeast), up = (r: FormRow) => strict ? r[factor]! > m : r[factor]! >= m
    const hi = x.filter(up), lo = x.filter(r => !up(r)); if (hi.length < SIDE || lo.length < SIDE) return { factor, n, state: 'few' }
    const high = mean(hi.map(r => r.score)), low = mean(lo.map(r => r.score))
    return { factor, n, state: 'none', cut: Math.min(...hi.map(r => r[factor]!)), high, low, nHigh: hi.length, nLow: lo.length, gap: high - low, p: permutationP(hi.map(r => r.score), lo.map(r => r.score)) }
  })
  const tested = l.filter(x => x.p != null).sort((a, b) => a.p! - b.p!)
  for (const [i, x] of tested.entries()) { if (x.p! * (tested.length - i) >= 0.05) break; if (Math.abs(x.gap!) >= 1) x.state = 'link' }
  return l
}

export type Sign = { what: Factor | 'restingHr', bad: boolean, value: number, usual?: number }
export type Today = { state: 'unknown' | 'good' | 'usual' | 'rough', signs: Sign[] }
/** Today against the person's own last four weeks. Two bad signs, or a very short night, make a rough day. */
export function todayForm(date: string, notes: Rec<'dayNote'>[], health: Rec<'health'>[]): Today {
  const note = notes.find(n => n.id === date)?.data as DayNote | undefined, from = addDays(date, -28), past = health.filter(h => h.id >= from && h.id < date).map(h => h.data as HealthDay), now = health.find(h => h.id === date)?.data as HealthDay | undefined, signs: Sign[] = []
  const night = nightOf(now)?.min, nights = past.flatMap(h => nightOf(h)?.min || []), usual = nights.length >= 7 ? median(nights) : undefined
  if (night) signs.push({ what: 'sleep', value: night, bad: usual ? night < usual * 0.8 : night < 330, ...(usual ? { usual } : {}) })
  if (note?.sleepFeel != null) signs.push({ what: 'sleepFeel', value: note.sleepFeel, bad: note.sleepFeel <= 2 })
  if (note?.energy != null) signs.push({ what: 'energy', value: note.energy, bad: note.energy <= 2 })
  if (note?.soreness != null) signs.push({ what: 'soreness', value: note.soreness, bad: note.soreness >= 4 })
  if (note?.stress != null) signs.push({ what: 'stress', value: note.stress, bad: note.stress >= 4 })
  const rest = past.flatMap(h => h.restingHr ?? []); if (now?.restingHr && rest.length >= 10) { const m = mean(rest), sd = Math.sqrt(mean(rest.map(x => (x - m) ** 2))); signs.push({ what: 'restingHr', value: now.restingHr, usual: m, bad: now.restingHr >= m + Math.max(5, 2 * sd) }) }
  const bad = signs.filter(s => s.bad).length
  return { signs, state: !signs.length ? 'unknown' : bad >= 2 || (night != null && night < 240) ? 'rough' : !bad && signs.length >= 2 ? 'good' : 'usual' }
}
/** A lighter version of what is still to do: a tenth less weight and one set less where there are three or more. */
export function lighten(w: Workout): Workout {
  const step = (kg: number) => stepOf(kg >= 20 ? 2.5 : 1)
  return { ...w, exercises: w.exercises.map(e => inUnitOf(e.exerciseId, () => {
    const work = e.sets.filter(s => s.type === 'work'), drop = work.length >= 3 && !work.some(s => s.ramp) ? e.sets.findLastIndex(s => s.type === 'work' && !s.done) : -1
    return { ...e, sets: e.sets.filter((_, i) => i !== drop).map(s => s.done || s.type === 'warmup' || !s.kg ? s : { ...s, kg: Math.max(0, Math.round(Math.floor(s.kg * 0.9 / step(s.kg) + 1e-9) * step(s.kg) * 1e4) / 1e4) }) }
  })) }
}
