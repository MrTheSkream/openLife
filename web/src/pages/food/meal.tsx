import { CalendarPlus, ChefHat, Copy, Star } from 'lucide-react'
import { useState } from 'react'
import { addDays, weekdayOf } from '@openlife/shared/dates.ts'
import { newId, type DiaryEntry, type Recipe } from '@openlife/shared/schema.ts'
import { planFromEntry } from '@openlife/shared/weekplan.ts'
import { slotsOf, useProfile, useToday } from '../../lib/derive.ts'
import { L, cap, dayName, weekdayName } from '../../lib/i18n.ts'
import { go } from '../../lib/router.ts'
import { put, save } from '../../lib/store.ts'
import { Btn, Chip, Field, Input, Item, Sheet, useUi } from '../../ui/kit.tsx'
import { logEdits } from './common.tsx'

/** What can be done with a whole meal: keep it, cook it again, repeat it. */
export function MealSheet({ name, date, entries, onClose }: { name: string, date: string, entries: DiaryEntry[], onClose: () => void }) {
  const { toast } = useUi(), today = useToday(), p = useProfile(), slots = slotsOf(p), day = weekdayOf(date), [copy, setCopy] = useState<{ date: string, slot: string } | null>(null)
  const keep = (type: Recipe['type']) => { const id = newId(); put('recipe', id, { name: `${name}, ${dayName(date, { day: 'numeric', month: 'short' })}`, servings: 1, type, ingredients: entries.map(e => ({ name: e.name, nutrients: e.nutrients, ...(e.grams != null ? { grams: e.grams } : {}), ...(e.foodId ? { foodId: e.foodId } : {}) })) }); return id }
  if (copy) return <Sheet title={L('Copier le repas', 'Copy the meal')} onClose={onClose}><Field label={L('Jour', 'Day')}><Input type="date" value={copy.date} onChange={e => e.target.value && setCopy({ ...copy, date: e.target.value })} /></Field><div className="chips">{slots.map(s => <Chip key={s.id} on={copy.slot === s.id} onClick={() => setCopy({ ...copy, slot: s.id })}>{s.name}</Chip>)}</div><Btn k="p" wide onClick={() => { toast(L('Repas copié', 'Meal copied'), save(logEdits(copy, today, entries.map(({ date: _, slot: __, ...e }) => e)))); onClose() }}>{L('Copier', 'Copy')}</Btn></Sheet>
  return <Sheet title={name} onClose={onClose}><div className="list">
    <Item icon={<ChefHat size={20} />} title={L('En faire une recette', 'Turn it into a recipe')} sub={L('Avec ses ingrédients, à partager en parts', 'With its ingredients, split into servings')} onClick={() => { const id = keep('recipe'); onClose(); go(`/recipe/${id}`) }} />
    <Item icon={<Star size={20} />} title={L('Garder comme repas tout prêt', 'Keep as a ready-made meal')} sub={L('À remettre d’un geste un autre jour', 'One tap to add it again another day')} onClick={() => { keep('meal'); toast(L('Repas gardé dans tes recettes', 'Meal kept in your recipes')); onClose() }} />
    <Item icon={<CalendarPlus size={20} />} title={L(`Mettre au plan de chaque ${weekdayName(day)}`, `Put in the plan for every ${weekdayName(day)}`)} onClick={() => { toast(L(`${cap(weekdayName(day))} mis à jour`, `${weekdayName(day)} updated`), save(entries.map(e => ({ kind: 'mealPlan' as const, id: newId(), data: planFromEntry(e, day) })))); onClose() }} />
    <Item icon={<Copy size={20} />} title={L('Copier vers un autre jour', 'Copy to another day')} onClick={() => setCopy({ date: date >= today ? addDays(date, 1) : today, slot: entries[0]!.slot })} /></div></Sheet>
}
