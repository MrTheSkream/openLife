import { CalendarCheck, CalendarX2, Copy, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { addDays, range } from '@openlife/shared/dates.ts'
import { sum } from '@openlife/shared/nutrition.ts'
import { newId } from '@openlife/shared/schema.ts'
import { targetsOn } from '@openlife/shared/summary.ts'
import { planFor } from '@openlife/shared/weekplan.ts'
import { setProfile, useBody, useProfile, useSource } from '../../lib/derive.ts'
import { L, cap, dayName, fmt } from '../../lib/i18n.ts'
import { go } from '../../lib/router.ts'
import { get, save, useList } from '../../lib/store.ts'
import { U } from '../../lib/units.ts'
import { Bar, Btn, Icon, Input, Item, Page, Sheet, useUi } from '../../ui/kit.tsx'

/** Takes one day out of the weekly plan, or puts it back. Days long gone are forgotten. */
export function setPlanOff(date: string, off: boolean, today: string) {
  const l = (get('profile', 'me')?.planOff ?? []).filter(d => d !== date && d >= addDays(today, -30)); setProfile({ planOff: off ? [...l, date].sort().slice(-200) : l.length ? l : undefined })
}
/** The coming days: what is planned for each, by hand or by the weekly plan. */
export function FoodAhead() {
  const s = useSource(), b = useBody(s), p = useProfile(), plan = useList('mealPlan'), { toast, ask } = useUi(), [n, setN] = useState(14), [open, setOpen] = useState<string | null>(null), [copy, setCopy] = useState(false)
  const day = (d: string) => { const own = s.diary.filter(x => x.data.date === d), week = planFor(plan, d, p.planOff), t = sum([...own.map(x => x.data.nutrients), ...week.map(x => x.data.nutrients)]).total; return { own, week, kcal: t.energy ?? 0, protein: t.protein ?? 0, goal: targetsOn(s, b, d)?.kcal ?? 0, off: !!p.planOff?.includes(d) } }
  const x = open ? day(open) : null
  return <Page title={L('Prévoir mes repas', 'Plan my meals')} parent="/food"><p className="soft">{L('Choisis un jour et ajoute ce que tu mangeras. Le jour venu, tu confirmes.', 'Pick a day and add what you will eat. On the day, you confirm it.')}</p>
    <div className="list">{range(addDays(s.today, 1), addDays(s.today, n)).map(d => { const y = day(d), c = y.own.length + y.week.length; return <button type="button" key={d} className="item" onClick={() => setOpen(d)}><span className="t"><b>{cap(dayName(d, { weekday: 'long', day: 'numeric', month: 'short' }))}</b><small>{c ? [...new Set([...y.own, ...y.week].map(i => i.data.name))].slice(0, 3).join(', ') + (c > 3 ? '…' : '') : y.off ? L('Hors du plan de la semaine', 'Out of the weekly plan') : L('Rien de prévu', 'Nothing planned')}</small>{c > 0 && y.goal > 0 && <span style={{ display: 'block', marginTop: '.3rem' }}><Bar value={0} planned={y.kcal} max={y.goal} color="var(--food)" /></span>}</span>{c > 0 && <span className="v tn">{U.kcal.n(y.kcal)}</span>}</button> })}</div>
    <Btn onClick={() => setN(n + 14)}>{L('Deux semaines de plus', 'Two more weeks')}</Btn>
    <label className="card row"><span className="grow">{L('Un jour plus loin', 'A later day')}</span><Input type="date" min={addDays(s.today, 1)} aria-label={L('Choisir un jour', 'Pick a day')} onChange={e => e.target.value > s.today && setOpen(e.target.value)} style={{ width: 'auto' }} /></label>
    <Btn onClick={() => go('/meal-plan')}><CalendarCheck size={18} />{L('Ce que je mange chaque semaine', 'What I eat every week')}</Btn>
    {open && x && !copy && <Sheet title={cap(dayName(open, { weekday: 'long', day: 'numeric', month: 'long' }))} onClose={() => setOpen(null)}>
      {x.own.length + x.week.length > 0 && <><p className="tn">{U.kcal.s(x.kcal)}{x.goal > 0 && ` / ${U.kcal.n(x.goal)}`}, {fmt(x.protein)} g {L('de protéines', 'protein')}</p><div className="list" style={{ background: 'var(--bg)', boxShadow: 'none' }}>{x.own.map(i => <Item key={i.id} title={i.data.name} sub={i.data.grams != null ? `${fmt(i.data.grams)} g` : undefined} value={U.kcal.n(i.data.nutrients.energy)} right={<Icon label={`${L('Retirer', 'Remove')} ${i.data.name}`} onClick={() => toast(L('Retiré', 'Removed'), save([{ kind: 'diary', id: i.id }]))}><Trash2 size={17} /></Icon>} />)}{x.week.map(i => <Item key={i.id} title={i.data.name} sub={L('plan de la semaine', 'weekly plan')} value={U.kcal.n(i.data.nutrients.energy)} />)}</div></>}
      <Btn k="p" wide onClick={() => go(`/plan-food/${open}`)}><Plus size={18} />{L('Prévoir ce jour', 'Plan this day')}</Btn>
      {x.own.length > 0 && <Btn onClick={() => setCopy(true)}><Copy size={18} />{L('Copier vers un autre jour', 'Copy to another day')}</Btn>}
      {(x.off || x.week.length > 0) && <Btn onClick={() => setPlanOff(open, !x.off, s.today)}><CalendarX2 size={18} />{x.off ? L('Remettre le plan de la semaine', 'Bring the weekly plan back') : L('Sans le plan de la semaine ce jour-là', 'Without the weekly plan that day')}</Btn>}</Sheet>}
    {open && x && copy && <Sheet title={L('Copier vers', 'Copy to')} onClose={() => setCopy(false)}><Input type="date" min={addDays(s.today, 1)} aria-label={L('Choisir un jour', 'Pick a day')} onChange={async e => {
      const to = e.target.value; if (to <= s.today || to === open) return
      const there = s.diary.filter(i => i.data.date === to); if (there.length && !await ask({ title: L('Remplacer ce qui y est prévu ?', 'Replace what is planned there?'), text: there.map(i => i.data.name).slice(0, 4).join(', '), ok: L('Remplacer', 'Replace') })) return
      toast(L(`Copié au ${dayName(to, { weekday: 'long', day: 'numeric', month: 'short' })}`, `Copied to ${dayName(to, { weekday: 'long', day: 'numeric', month: 'short' })}`), save([...there.map(i => ({ kind: 'diary' as const, id: i.id })), ...x.own.map(i => { const { time: _, ...r } = i.data; return { kind: 'diary' as const, id: newId(), data: { ...r, date: to, planned: true } } })])); setCopy(false); setOpen(null)
    }} /></Sheet>}</Page>
}
