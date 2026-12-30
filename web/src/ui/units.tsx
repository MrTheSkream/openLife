import { useEffect, useState, type ComponentProps } from 'react'
import { feetInches, fromFeet, type Quantity } from '@openlife/shared/units.ts'
import { L } from '../lib/i18n.ts'
import { U, units } from '../lib/units.ts'
import { Num, Stepper } from './kit.tsx'

const of = (q: Exclude<Quantity, 'm'> | 'm') => q === 'm' ? U.km : U[q]
const clean = (n: number) => Math.round(n * 1000) / 1000
/** Number box in the person's unit. `value` and `onValue` stay in kg, cm, metres, ml or kcal. */
export function UNum({ q, value, onValue, ...p }: { q: Quantity } & ComponentProps<typeof Num>) {
  return <Num {...p} value={value == null ? undefined : clean(of(q).shown(value))} onValue={n => onValue(n == null ? undefined : of(q).stored(n))} />
}
/** Plus and minus in the person's unit. `step` is [metric, imperial], in the shown unit; limits are stored values. */
export function UStepper({ q, value, onValue, step, min, max, ...p }: { q: Quantity, step: [number, number] } & Omit<ComponentProps<typeof Stepper>, 'step' | 'unit'>) {
  const x = of(q), metric = q === 'kcal' ? units().kcal === 'kcal' : q === 'perKg' ? !U.imperial('kg') : q === 'g' || !U.imperial(q)
  return <Stepper {...p} value={clean(x.shown(value))} onValue={n => onValue(x.stored(n))} step={step[metric ? 0 : 1]} unit={x.u()} {...(min == null ? {} : { min: clean(x.v(min)) })} {...(max == null ? {} : { max: clean(x.v(max)) })} />
}
/** How much was eaten or drunk: grams, or the volume of a drink. */
export const Amount = ({ ml, value, step = 10, ...p }: { ml?: boolean | undefined, value: number, step?: number } & Omit<ComponentProps<typeof Stepper>, 'unit' | 'value' | 'step'>) => ml ? <UStepper {...p} q="ml" value={value} step={[step, 1]} /> : <Stepper {...p} value={value} step={step} unit="g" />
/** Height: centimetres, or feet and inches. */
export function HeightNum({ value, onValue }: { value: number | undefined, onValue: (cm: number | undefined) => void }) {
  const [t, setT] = useState<[number | undefined, number | undefined]>(value ? feetInches(value) : [undefined, undefined])
  useEffect(() => { if (value && t[0] != null && Math.abs(fromFeet(t[0], t[1] ?? 0) - value) > 1.3) setT(feetInches(value)) }, [value])
  if (units().cm === 'cm') return <Num int value={value == null ? undefined : Math.round(value)} aria-label={L('Taille (cm)', 'Height (cm)')} onValue={onValue} />
  const set = (f: number | undefined, i: number | undefined) => { setT([f, i]); if (f != null && f >= 3 && f <= 8) onValue(fromFeet(f, Math.min(11, i ?? 0))) }
  return <span className="row" style={{ gap: '.3rem' }}><Num int value={t[0]} aria-label={L('Taille, pieds', 'Height, feet')} onValue={f => set(f, t[1])} /><span className="soft">′</span><Num int value={t[1]} aria-label={L('Taille, pouces', 'Height, inches')} onValue={i => set(t[0], i)} /><span className="soft">″</span></span>
}
