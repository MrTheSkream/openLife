import type { Profile } from './schema.ts'

/** What to drink in a day, and why: `auto` when worked out here, not when the person set their own goal. */
export type WaterGoal = { ml: number, base: number, sport: number, auto: boolean }
/** 2000 is what every profile starts with: until someone chooses, the app works it out. */
export const waterAuto = (p: Pick<Profile, 'waterAuto' | 'waterGoalMl'>) => p.waterAuto ?? p.waterGoalMl === 2000
/**
 * Drinks only, food brings about a fifth more. At least the European reference for an adult (EFSA 2010: 2 L for a man,
 * 1.6 L for a woman), 25 ml per kilo above it, and half a litre per hour of sport. Capped, as too much is no better.
 */
export function waterGoal(p: Pick<Profile, 'waterAuto' | 'waterGoalMl' | 'sex'>, kg: number | null, sportMin: number): WaterGoal {
  if (!waterAuto(p)) return { ml: p.waterGoalMl, base: p.waterGoalMl, sport: 0, auto: false }
  const round = (n: number) => Math.round(n / 100) * 100, least = p.sex === 'male' ? 2000 : p.sex === 'female' ? 1600 : 1800
  const base = round(Math.min(3000, Math.max(least, (kg ?? 0) * 25))), sport = round(Math.min(1500, Math.max(0, sportMin) / 60 * 500))
  return { ml: base + sport, base, sport, auto: true }
}
/** Minutes of sport of a day: what was done, or an hour for each workout still planned. Walks are left out, as ordinary days have some. */
export function sportMinutes(o: { workouts: { start?: string | undefined, end?: string | undefined, durationSec?: number | undefined }[], activities: { type: string, min: number }[], planned: number }): number {
  const long = (w: (typeof o.workouts)[number]) => w.durationSec ? w.durationSec / 60 : w.start && w.end ? (Date.parse(w.end) - Date.parse(w.start)) / 60000 : 60
  return Math.round(o.workouts.reduce((a, w) => a + Math.min(240, Math.max(0, long(w))), 0) + o.activities.reduce((a, x) => a + (x.type === 'walk' ? 0 : Math.min(600, x.min)), 0) + (o.workouts.length ? 0 : o.planned * 60))
}
