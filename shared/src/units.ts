import type { Profile } from './schema.ts'

// Everything is stored in kg, cm, metres, ml and kcal. Only what is shown or typed is converted, and only here.
export type Quantity = 'kg' | 'cm' | 'm' | 'ml' | 'kcal' | 'perKg' | 'g'
export type Units = { kg: 'kg' | 'lb', cm: 'cm' | 'in', m: 'km' | 'mi', ml: 'ml' | 'fl oz', kcal: 'kcal' | 'kJ' }
type Prefs = Pick<Profile, 'units' | 'energyUnit'> & Partial<Pick<Profile, 'weightUnit' | 'lengthUnit' | 'distanceUnit' | 'volumeUnit'>>
export function unitsOf(p: Prefs | undefined): Units {
  const us = p?.units === 'imperial'
  return { kg: p?.weightUnit ?? (us ? 'lb' : 'kg'), cm: p?.lengthUnit ?? (us ? 'in' : 'cm'), m: p?.distanceUnit ?? (us ? 'mi' : 'km'), ml: p?.volumeUnit ?? (us ? 'fl oz' : 'ml'), kcal: p?.energyUnit ?? 'kcal' }
}
export const LB = 0.45359237, INCH = 2.54, MILE = 1609.344, FLOZ = 29.5735295625, KJ = 4.184
/** How many shown units make one stored unit. */
export const factor = (u: Units, q: Quantity): number => ({ kg: u.kg === 'lb' ? 1 / LB : 1, cm: u.cm === 'in' ? 1 / INCH : 1, m: u.m === 'mi' ? 1 / MILE : 1 / 1000, ml: u.ml === 'fl oz' ? 1 / FLOZ : 1, kcal: u.kcal === 'kJ' ? KJ : 1, perKg: u.kg === 'lb' ? LB : 1, g: 1 })[q]
export const unitName = (u: Units, q: Quantity): string => q === 'perKg' ? `g/${u.kg}` : q === 'g' ? 'g' : u[q]
export const isMetric = (u: Units, q: Quantity) => factor(u, q) === 1 || (q === 'm' && u.m === 'km')
const round = (n: number, d: number) => { const f = 10 ** d; return Math.round((n + Math.sign(n) * 1e-9) * f) / f }
/** Stored value to the number shown. Metric values are left as they were typed; others lose the noise of converting, so a typed number comes back as typed. */
export const toShown = (u: Units, q: Quantity, v: number, digits = q === 'm' ? 3 : q === 'kcal' ? 1 : 2): number => {
  const n = v * factor(u, q)
  if (isMetric(u, q)) return q === 'm' ? round(n, 3) : v
  return round(n, digits)
}
/** Typed number back to what is stored, precise enough to come back as typed. */
export const toStored = (u: Units, q: Quantity, n: number): number => isMetric(u, q) && q !== 'm' ? n : round(n / factor(u, q), 4)

export const feetInches = (cm: number): [number, number] => { const t = Math.round(cm / INCH); return [Math.floor(t / 12), t % 12] }
export const fromFeet = (ft: number, inch: number) => round((ft * 12 + inch) * INCH, 1)

// Jumps a gym can really make. A 2.5 kg step written before the person counted in pounds is a 5 lb step, not 5.51.
const JUMPS = { kg: [0.25, 0.5, 1, 1.25, 2, 2.5, 5, 10, 15, 20], lb: [0.5, 1, 2.5, 5, 10, 15, 20, 25, 45].map(x => round(x * LB, 4)) }
/** The same jump, on the nearest one that exists in the unit the person counts in. One typed in that unit is kept. */
export function jumpIn(unit: 'kg' | 'lb', kg: number): number {
  const n = unit === 'lb' ? kg / LB : kg, grain = unit === 'lb' ? 0.5 : 0.25
  if (!(kg > 0) || Math.abs(n - Math.round(n / grain) * grain) < 0.002) return kg
  return JUMPS[unit].reduce((b, x) => Math.abs(Math.log(x / kg)) < Math.abs(Math.log(b / kg)) ? x : b)
}

/** The usual plates, bars and jumps of a gym that counts in pounds or in kilos, stored in kg. */
export const gymDefaults = (u: Units) => u.kg === 'lb'
  ? { barKg: round(45 * LB, 4), ezBarKg: round(20 * LB, 4), trapBarKg: round(55 * LB, 4), smithKg: round(35 * LB, 4), plates: [45, 35, 25, 10, 5, 2.5].map(x => ({ kg: round(x * LB, 4), pairs: 4 })), step: round(5 * LB, 4), smallStep: round(2.5 * LB, 4) }
  : { barKg: 20, ezBarKg: 10, trapBarKg: 25, smithKg: 15, plates: [25, 20, 15, 10, 5, 2.5, 1.25].map(kg => ({ kg, pairs: 4 })), step: 2.5, smallStep: 1 }
/** Drinks people really pour. */
export const glasses = (u: Units) => u.ml === 'fl oz' ? [8, 12, 16].map(x => round(x * FLOZ, 1)) : [250, 330, 500]
