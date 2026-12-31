import { Play, Plus } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { plannedFor } from '@openlife/shared/training.ts'
import { letGo, toPickUp } from '@openlife/shared/session.ts'
import { useExercises, useSource, useToday, useWorkouts } from '../../lib/derive.ts'
import { L, dayName } from '../../lib/i18n.ts'
import { go } from '../../lib/router.ts'
import { get, list, put, useList, useSync } from '../../lib/store.ts'
import { wakeSound } from '../../lib/timer.ts'
import { Btn, Page, useUi } from '../../ui/kit.tsx'
import { pickUp, startWorkout } from './start.ts'

/** Opened from a widget: straight into the workout asked for, or the one already running. Without a routine it starts the one of the day, else a free one. */
export function StartNow({ id }: { id: string }) {
  const s = useSource(), done = useWorkouts(), sync = useSync(), once = useRef(false)
  useEffect(() => {
    if (once.current) return
    if (list('workout').some(w => w.data.active)) { once.current = true; return go('/session', true) }
    const today = plannedFor(s.plan, s.today, done).ids.find(x => get('routine', x) && !done.some(w => w.date === s.today && w.routineId === x)), pick = id && get('routine', id) ? id : today
    once.current = true; go('/train', true); startWorkout(pick)
  }, [sync])
  return <Page title={L('Séance', 'Workout')} parent="/train"><p className="soft">…</p></Page>
}
/** What the last workout left undone, offered once for a week. */
export function PickUpCard() {
  const l = useList('workout'), today = useToday(), { nameOf } = useExercises(), { toast } = useUi(), x = toPickUp(l, today), run = l.find(w => w.data.active)
  if (!x || run?.data.timer) return null
  const sets = x.left.reduce((n, e) => n + e.sets.length, 0), when = x.date === today ? L('aujourd’hui', 'today') : dayName(x.date, { weekday: 'long' })
  return <section className="card stack"><div><h2 style={{ fontSize: '1.08rem', margin: 0 }}>{L(`Il restait ${sets} série${sets > 1 ? 's' : ''} de « ${x.name} »`, `${sets} set${sets > 1 ? 's' : ''} left of “${x.name}”`)}</h2><p className="small soft">{when} : {x.left.map(e => `${nameOf(e.exerciseId, e.name)} (${e.sets.length})`).join(', ')}</p></div>
    <div className="row wrap"><Btn sm k="p" onClick={() => { wakeSound(); pickUp(x.id, L(`Suite de ${x.name}`, `Rest of ${x.name}`), x.left) }}>{run ? <><Plus size={17} />{L('Ajouter à ma séance', 'Add to my workout')}</> : <><Play size={17} />{L('Les faire', 'Do them')}</>}</Btn><Btn sm onClick={() => toast(L('D’accord, on oublie', 'All right, forgotten'), put('workout', x.id, letGo(get('workout', x.id)!)))}>{L('Laisser tomber', 'Let it go')}</Btn></div></section>
}
