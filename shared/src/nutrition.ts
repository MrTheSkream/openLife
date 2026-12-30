import { NUTRIENTS, type Nutrients, type Profile, type Nutrient } from './schema.ts'
import { addDays, daysBetween, weekdayOf } from './dates.ts'

export const KCAL_PER_KG = 7700
const r0 = Math.round

export function scale(n: Nutrients, factor: number): Nutrients {
  const out: Nutrients = {}
  for (const k of NUTRIENTS) { const v = n[k]; if (v != null) out[k] = Math.round(v * factor * 1000) / 1000 }
  return out
}
/** Sum that remembers which nutrients some entries did not state, so a total can say "at least". */
export function sum(list: Nutrients[]): { total: Nutrients, partial: Set<Nutrient> } {
  const total: Nutrients = {}, partial = new Set<Nutrient>()
  for (const k of NUTRIENTS) {
    let seen = false, missing = false, t = 0
    for (const n of list) { const v = n[k]; if (v == null) missing = true; else { seen = true; t += v } }
    if (seen) { total[k] = Math.round(t * 1000) / 1000; if (missing) partial.add(k) }
  }
  return { total, partial }
}
export const energyFromMacros = (n: Nutrients) => r0((n.protein ?? 0) * 4 + (n.carbs ?? 0) * 4 + (n.fat ?? 0) * 9 + (n.alcohol ?? 0) * 7 + (n.fiber ?? 0) * 2)

const ACTIVITY = { sedentary: 1.35, light: 1.5, moderate: 1.65, high: 1.85 }
/** Resting burn, Mifflin-St Jeor. "Other" uses the middle of the two published constants. */
export function restingBurn(p: Pick<Profile, 'sex' | 'heightCm' | 'birthYear' | 'restingKcal'>, kg: number, year: number) {
  if (p.restingKcal) return p.restingKcal
  const age = p.birthYear ? year - p.birthYear : 35
  return 10 * kg + 6.25 * (p.heightCm ?? 170) - 5 * age + (p.sex === 'male' ? 5 : p.sex === 'female' ? -161 : -78)
}
export const estimatedBurn = (p: Profile, kg: number, year: number) => r0(restingBurn(p, kg, year) * ACTIVITY[p.activity])

export type Point = { date: string, kg: number }
/** One value per day: the first weigh-in of the day, the one closest to waking up. */
export function dailyWeights(list: { date: string, kg: number, time?: string | undefined }[]): Point[] {
  const by = new Map<string, { kg: number, time: string }>()
  for (const w of list) { const t = w.time ?? '', cur = by.get(w.date); if (!cur || t < cur.time) by.set(w.date, { kg: w.kg, time: t }) }
  return [...by].map(([date, v]) => ({ date, kg: v.kg })).sort((a, b) => a.date < b.date ? -1 : 1)
}
/** Exponential trend that takes gaps into account: water comes and goes, the trend barely moves. */
export function trend(points: Point[], halfLifeDays = 6): Point[] {
  let t = 0, prev = ''
  return points.map((p, i) => {
    if (i === 0) t = p.kg
    else t += (p.kg - t) * (1 - 0.5 ** (daysBetween(prev, p.date) / halfLifeDays))
    prev = p.date
    return { date: p.date, kg: Math.round(t * 1000) / 1000 }
  })
}
/** Least-squares slope in kg per day. */
export function slope(points: Point[]): number | null {
  if (points.length < 2) return null
  const x0 = points[0]!.date, xs = points.map(p => daysBetween(x0, p.date)), n = xs.length
  const mx = xs.reduce((a, b) => a + b, 0) / n, my = points.reduce((a, p) => a + p.kg, 0) / n
  let sxy = 0, sxx = 0
  points.forEach((p, i) => { sxy += (xs[i]! - mx) * (p.kg - my); sxx += (xs[i]! - mx) ** 2 })
  return sxx ? sxy / sxx : null
}

export type Burn = { value: number, formula: number, measured?: number, confidence: number, loggedDays: number, weighIns: number, intake?: number, ratePerWeek?: number, windowDays: number }
/**
 * What the person really burns: food eaten minus the energy that left or joined the body.
 * It starts at the formula (or their last agreed value) and moves to the measurement as days add up.
 */
export function measuredBurn(o: { profile: Profile, today: string, weights: Point[], intakeByDay: Map<string, number>, windowDays?: number }): Burn {
  const w = o.windowDays ?? 28, from = addDays(o.today, -w)
  const pts = o.weights.filter(p => p.date >= from && p.date <= o.today)
  const lastKg = o.weights.filter(p => p.date <= o.today).at(-1)?.kg ?? 75
  const formula = estimatedBurn(o.profile, lastKg, +o.today.slice(0, 4)), base = o.profile.expenditure ?? formula
  // Today is not over yet, and a day under 500 kcal is a day someone forgot to log.
  const eaten = [...o.intakeByDay].filter(([d, k]) => d >= from && d < o.today && k >= 500).map(([, k]) => k)
  const out: Burn = { value: base, formula, confidence: 0, loggedDays: eaten.length, weighIns: pts.length, windowDays: w }
  const s = slope(pts)
  if (eaten.length) out.intake = r0(eaten.reduce((a, b) => a + b, 0) / eaten.length)
  if (s != null) out.ratePerWeek = Math.round(s * 7 * 100) / 100
  const span = pts.length ? daysBetween(pts[0]!.date, pts.at(-1)!.date) : 0
  if (s == null || out.intake == null || span < 10 || pts.length < 5 || eaten.length < 7) return out
  const measured = out.intake - s * KCAL_PER_KG
  if (measured < 800 || measured > 8000) return out
  out.measured = r0(measured)
  const covered = Math.min(1, eaten.length / Math.max(1, span))
  out.confidence = Math.round(Math.min(1, span / 21) * covered * Math.min(1, pts.length / 12) * 100) / 100
  out.value = r0(base + (measured - base) * out.confidence)
  return out
}

/** The dated target in force that day; the one that started last wins. */
export const datedFor = (p: Pick<Profile, 'datedTargets'>, date: string) => (p.datedTargets ?? []).filter(d => d.from <= date && (!d.to || date <= d.to)).sort((a, b) => a.from < b.from ? 1 : -1)[0]
/** Goal of each meal, for the meals that have a share or their own protein amount. */
export function mealTargets(meals: { id: string, share?: number | undefined, proteinG?: number | undefined }[], t: Pick<Targets, 'kcal' | 'protein'>): Map<string, { kcal?: number, protein?: number }> {
  const out = new Map<string, { kcal?: number, protein?: number }>()
  for (const m of meals) if (m.share || m.proteinG) out.set(m.id, { ...(m.share ? { kcal: r0(t.kcal * m.share / 1000) * 10 } : {}), ...(m.proteinG ? { protein: m.proteinG } : m.share ? { protein: r0(t.protein * m.share / 100) } : {}) })
  return out
}
export type Targets = { kcal: number, protein: number, proteinMin: number, carbs: number, fat: number, fiber: number, pacePerWeek: number, floor: boolean }
export function weeklyPace(p: Profile, kg: number): number {
  if (p.goal === 'maintain') return 0
  const pace = p.pacePctWeek != null ? kg * p.pacePctWeek / 100 : p.paceKgWeek ?? (p.goal === 'lose' ? kg * 0.006 : kg * 0.002)
  const left = p.goalKg != null ? (p.goal === 'lose' ? kg - p.goalKg : p.goalKg - kg) : Infinity
  if (left <= 0) return 0
  const eased = p.softLanding && left < 3 ? pace * Math.max(0.35, left / 3) : pace
  return p.goal === 'lose' ? -eased : eased
}
export function targets(p: Profile, o: { burn: number, kg: number, date: string, training?: boolean, trainingDays?: number }): Targets {
  const pace = weeklyPace(p, o.kg)
  const dated = datedFor(p, o.date)
  let kcal = dated?.kcal ?? (dated?.hold ? o.burn : p.kcalOverride ?? o.burn + pace * KCAL_PER_KG / 7)
  // Food moves from rest days to training days; the week keeps its total.
  const n = o.trainingDays ?? 0
  if (p.trainingDayKcal && n > 0 && n < 7) kcal += o.training ? p.trainingDayKcal : -p.trainingDayKcal * n / (7 - n)
  kcal += p.weekdayAdjust[String(weekdayOf(o.date)) as '0'] ?? 0
  // Never below the resting burn, with 1,200 kcal as the lowest value anyone gets.
  const low = Math.max(1200, r0(restingBurn(p, o.kg, +o.date.slice(0, 4)) * 0.95)), floor = p.kcalOverride == null && dated?.kcal == null && kcal < low
  if (floor) kcal = low
  kcal = r0(kcal / 10) * 10
  const pct = p.macroPct
  const protein = r0(dated?.protein ?? p.proteinG ?? (pct ? kcal * pct.protein / 400 : p.proteinPerKg * o.kg))
  const keto = !pct && dated?.carbs == null && p.carbsG == null ? p.ketoCarbsG : undefined
  const fat = r0(dated?.fat ?? p.fatG ?? (pct ? kcal * pct.fat / 900 : keto != null ? Math.max(0, (kcal - protein * 4 - keto * 4) / 9) : p.fatPerKg * o.kg))
  const carbs = r0(dated?.carbs ?? p.carbsG ?? keto ?? (pct && dated?.protein == null && dated?.fat == null && p.proteinG == null && p.fatG == null ? kcal * pct.carbs / 400 : Math.max(0, (kcal - protein * 4 - fat * 9) / 4)))
  return { kcal, protein, proteinMin: r0(p.proteinMinG ?? protein * 0.82), carbs, fat, fiber: r0(kcal / 1000 * 14), pacePerWeek: dated?.hold ? 0 : Math.round(pace * 100) / 100, floor }
}
/** Date the trend reaches the goal at the pace of the last weeks; null when it is not heading there. */
export function goalDate(today: string, kg: number, goalKg: number | undefined, ratePerWeek: number | undefined): string | null {
  if (goalKg == null || !ratePerWeek) return null
  const weeks = (goalKg - kg) / ratePerWeek
  return weeks > 0 && weeks < 260 ? addDays(today, Math.ceil(weeks * 7)) : null
}
/** US Navy tape formula, in centimetres. */
export function navyBodyFat(sex: Profile['sex'], heightCm: number, v: { waist?: number | undefined, neck?: number | undefined, hips?: number | undefined }): number | null {
  if (!v.waist || !v.neck || sex === 'other') return null
  const girth = sex === 'male' ? v.waist - v.neck : v.waist + (v.hips ?? NaN) - v.neck
  if (!(girth > 0)) return null
  const d = sex === 'male' ? 1.0324 - 0.19077 * Math.log10(girth) + 0.15456 * Math.log10(heightCm) : 1.29579 - 0.35004 * Math.log10(girth) + 0.221 * Math.log10(heightCm)
  const pct = 495 / d - 450
  return pct > 2 && pct < 70 ? Math.round(pct * 10) / 10 : null
}

/** Adult reference intakes (EFSA PRI/AI, 2010-2019). A person can replace any of them. Omega-3: 0.5% of the energy as ALA, plus 250 mg of EPA and DHA. */
export function references(sex: Profile['sex']): Nutrients {
  const m = sex !== 'female'
  return { fiber: 25, calciumMg: 950, ironMg: m ? 11 : 16, magnesiumMg: m ? 350 : 300, potassiumMg: 3500, phosphorusMg: 550, zincMg: m ? 11 : 8.5, copperMg: m ? 1.6 : 1.3, manganeseMg: 3, iodineUg: 150, seleniumUg: 70,
    vitAUg: m ? 750 : 650, vitCMg: m ? 110 : 95, vitDUg: 15, vitEMg: m ? 13 : 11, vitKUg: 70, vitB1Mg: 1, vitB2Mg: 1.6, vitB3Mg: 16, vitB5Mg: 5, vitB6Mg: m ? 1.7 : 1.6, vitB9Ug: 330, vitB12Ug: 4, omega3: m ? 1.6 : 1.3 }
}
