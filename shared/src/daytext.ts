import type { DayNote, DiaryEntry, HealthDay, Workout } from './schema.ts'
import { drinkSum, glasses } from './drinks.ts'
import { sum, type Targets } from './nutrition.ts'
import { nightOf } from './summary.ts'
import { setsOf, volumeOf } from './training.ts'
import { toShown, unitsOf, type Units } from './units.ts'

export type DayParts = { title: string, lang: 'fr' | 'en', entries: DiaryEntry[], slots: { id: string, name: string }[], targets: Targets | null, kg?: number | undefined, waterMl: number, health?: HealthDay | undefined, workouts: Workout[], note?: DayNote | undefined, units?: Units, /** The app's own languages and numbers; French and English work without. */ say?: (fr: string, en: string) => string, locale?: string }
/** The day in plain words, to paste in a message, a notebook or a chat. */
export function dayText(o: DayParts): string {
  const fr = o.lang === 'fr', L = o.say ?? ((a: string, b: string) => fr ? a : b), u = o.units ?? unitsOf(undefined), n = (v: number, d = 0) => v.toLocaleString(o.locale ?? (fr ? 'fr-FR' : 'en-GB'), { maximumFractionDigits: d }).replace(/ | /g, ' '), hm = (m: number) => `${Math.floor(m / 60)} h ${String(Math.round(m % 60)).padStart(2, '0')}`
  const eaten = o.entries.filter(e => !e.planned), t = sum(eaten.map(e => e.nutrients)).total, out = [o.title, ''], known = new Set(o.slots.map(s => s.id)), slots = [...o.slots, ...[...new Set(eaten.map(e => e.slot))].filter(s => !known.has(s)).map(id => ({ id, name: id }))]
  if (eaten.length) out.push(`${L('Mangé', 'Eaten')} : ${n(toShown(u, 'kcal', t.energy ?? 0))}${o.targets ? ` / ${n(toShown(u, 'kcal', o.targets.kcal))}` : ''} ${u.kcal}, ${n(t.protein ?? 0)}${o.targets ? ` / ${o.targets.protein}` : ''} g ${L('de protéines', 'protein')}, ${n(t.carbs ?? 0)} g ${L('de glucides', 'carbs')}, ${n(t.fat ?? 0)} g ${L('de lipides', 'fat')}`)
  for (const s of slots) { const l = eaten.filter(e => e.slot === s.id); if (l.length) out.push('', `${s.name} (${n(toShown(u, 'kcal', sum(l.map(e => e.nutrients)).total.energy ?? 0))} ${u.kcal})`, ...l.map(e => `- ${e.name}${e.grams != null ? `, ${e.ml != null ? `${n(toShown(u, 'ml', e.grams), u.ml === 'ml' ? 0 : 1)} ${u.ml}` : `${n(e.grams)} g`}` : ''} : ${n(toShown(u, 'kcal', e.nutrients.energy ?? 0))} ${u.kcal}${e.estimated ? L(' (estimé)', ' (estimated)') : ''}`)) }
  const more: string[] = [], d = drinkSum(eaten), night = nightOf(o.health)
  if (o.waterMl) more.push(`${L('Eau', 'Water')} : ${u.ml === 'ml' ? `${n(o.waterMl / 1000, 2)} L` : `${n(toShown(u, 'ml', o.waterMl))} ${u.ml}`}`)
  if (d.caffeineMg) more.push(`${L('Caféine', 'Caffeine')} : ${n(d.caffeineMg)} mg`); if (d.alcohol) more.push(`${L('Alcool', 'Alcohol')} : ${n(glasses(d.alcohol), 1)} ${L('verre(s)', 'glass(es)')}`)
  if (o.kg) more.push(`${L('Poids', 'Weight')} : ${n(toShown(u, 'kg', o.kg), 1)} ${u.kg}`); if (night) more.push(`${L('Sommeil', 'Sleep')} : ${hm(night.min)}`); if (o.health?.steps) more.push(`${L('Pas', 'Steps')} : ${n(o.health.steps)}`); if (o.health?.restingHr) more.push(`${L('Pouls au repos', 'Resting pulse')} : ${o.health.restingHr} bpm`)
  for (const w of o.workouts) more.push(`${L('Séance', 'Workout')} : ${w.name}, ${setsOf(w)} ${L('séries', 'sets')}${volumeOf(w) ? `, ${n(toShown(u, 'kg', volumeOf(w)))} ${u.kg}` : ''}`)
  if (o.note?.text) more.push(`${L('Note', 'Note')} : ${o.note.text}`)
  if (more.length) out.push('', ...more)
  return fr ? out.join('\n') : out.join('\n').replace(/ : /g, ': ')
}
