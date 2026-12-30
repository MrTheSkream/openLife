import { MILE, factor, feetInches, toShown, toStored, unitName, unitsOf, type Quantity, type Units } from '@openlife/shared/units.ts'
import { fmt, signed } from './i18n.ts'
import { get } from './store.ts'

/** The person's units, read when drawing. Pages keep kg, cm, metres, ml and kcal and only call these to show them. */
export const units = (): Units => unitsOf(get('profile', 'me'))
const helpers = (units: () => Units) => {
  const num = (q: Quantity, v: number, d: number) => { const u = units(); return fmt(toShown(u, q, v, d), d) }
  const make = (q: Quantity, digits: number) => ({
    /** Number and unit. */ s: (v: number | null | undefined, d = digits) => `${num(q, v ?? 0, d)} ${unitName(units(), q)}`,
    /** Number alone. */ n: (v: number | null | undefined, d = digits) => num(q, v ?? 0, d),
    /** With its sign: a change. */ d: (v: number, d = digits) => `${signed(v * factor(units(), q), d)} ${unitName(units(), q)}`,
    /** Unit alone. */ u: () => unitName(units(), q),
    /** Plain number in the shown unit, for charts. */ v: (v: number) => v * factor(units(), q),
    shown: (v: number) => toShown(units(), q, v), stored: (n: number) => toStored(units(), q, n),
  })
  const imperial = (q: 'kg' | 'cm' | 'm' | 'ml') => ({ kg: 'lb', cm: 'in', m: 'mi', ml: 'fl oz' } as const)[q] === units()[q]
  return {
    units, imperial,
    kg: make('kg', 1), cm: make('cm', 1), km: make('m', 1), ml: make('ml', 0), kcal: make('kcal', 0), perKg: make('perKg', 2), g: make('g', 0),
    /** Food: grams, or the volume of a drink. */
    amount: (n: number, ml?: boolean) => ml ? `${num('ml', n, imperial('ml') ? 1 : 0)} ${unitName(units(), 'ml')}` : `${fmt(n)} g`,
    /** Seconds per kilometre, as seconds per kilometre or per mile. */
    pace: (sec: number) => sec * (units().m === 'mi' ? MILE / 1000 : 1),
    height: (cm: number) => { if (units().cm === 'cm') return `${fmt(cm)} cm`; const [f, i] = feetInches(cm); return `${f}′ ${i}″` },
    /** Large amounts of water: litres, or ounces. */
    water: (ml: number, d = 2) => units().ml === 'ml' ? fmt(ml / 1000, d) : num('ml', ml, 0), waterU: () => units().ml === 'ml' ? 'L' : 'fl oz',
    /** Total lifted: tonnes, or thousands of pounds. */
    heavy: (kg: number) => units().kg === 'kg' ? `${fmt(kg / 1000, 1)} t` : `${fmt(Math.round(kg * factor(units(), 'kg') / 100) * 100)} lb`,
  }
}
export type Show = ReturnType<typeof helpers>
/** In the person's units. */
export const U = helpers(units)
const inKg = helpers(() => ({ ...units(), kg: 'kg' })), inLb = helpers(() => ({ ...units(), kg: 'lb' }))
/** With loads in this unit; the person's own when there is none. */
export const inUnit = (u: 'kg' | 'lb' | undefined): Show => u === 'kg' ? inKg : u === 'lb' ? inLb : U
/** For one exercise: it may count in pounds while the person counts in kilos, or the other way round. */
export const Ux = (exerciseId: string | undefined): Show => inUnit(exerciseId ? get('exercisePref', exerciseId)?.unit : undefined)
