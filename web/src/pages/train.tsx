import { CalendarDays, Check, History, MessageCircle, Mic, Pencil, Play, Plus, Repeat2, Search, SlidersHorizontal, Sparkles, Trophy, Weight, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { addDays, range, startOfWeek, weekdayOf } from '@openlife/shared/dates.ts'
import { findExercises, type CatalogExercise } from '@openlife/shared/exercises.ts'
import { EQUIPMENT, MUSCLES, newId, type Exercise, type Muscle, type Workout } from '@openlife/shared/schema.ts'
import { bestOf, byDate, counts, oneRm, plannedFor, plates, sessionsOf, setsOf, volumeOf } from '@openlife/shared/training.ts'
import { moduleOn, setProfile, useBody, useExercises, useHeavy, useProfile, useSource, useToday, useWorkouts } from '../lib/derive.ts'
import { L, cap, clock, dayName, fmt, hm, shortDay, weekdayName } from '../lib/i18n.ts'
import { U, units } from '../lib/units.ts'
import { isLocal, raw } from '../lib/api.ts'
import { go } from '../lib/router.ts'
import { add, get, list, put, remove, save, useList, useRec } from '../lib/store.ts'
import { wakeSound } from '../lib/timer.ts'
import { BodyMap, Figure } from '../ui/Figure.tsx'
import { LineChart } from '../ui/charts.tsx'
import { Media, cleanImage } from './health.tsx'
import { OwnGear } from './exercises.tsx'
import { StreakLine } from './progress/stats.tsx'
import { RepRecords } from './session/after.tsx'
import { Bands } from './session/bands.tsx'
import { gymDefaults } from '@openlife/shared/units.ts'
import { stock } from './session/live.tsx'
import { SessionOptions } from './session/options.tsx'
import { Rack } from './session/rack.tsx'
import { LightAdvice, movePlanned } from './session/plan.tsx'
import { RoutineList } from './session/routine.tsx'
import { logPast, startWorkout } from './session/start.ts'
import { PickUpCard } from './session/pickup.tsx'
import { summary } from './session/text.tsx'
import { Btn, Chip, Empty, Field, Icon, Input, Item, Num, Page, Seg, Sheet, Stepper, Switch, useUi } from '../ui/kit.tsx'
import { UNum } from '../ui/units.tsx'

export const muscleName = (m: Muscle) => ({ chest: L('Pectoraux', 'Chest'), frontDelts: L('Épaules avant', 'Front delts'), sideDelts: L('Épaules côté', 'Side delts'), rearDelts: L('Épaules arrière', 'Rear delts'), triceps: 'Triceps', biceps: 'Biceps', forearms: L('Avant-bras', 'Forearms'), lats: L('Grand dorsal', 'Lats'), upperBack: L('Haut du dos', 'Upper back'), traps: L('Trapèzes', 'Traps'), lowerBack: L('Lombaires', 'Lower back'), abs: L('Abdos', 'Abs'), obliques: L('Obliques', 'Obliques'), glutes: L('Fessiers', 'Glutes'), quads: L('Quadriceps', 'Quads'), hamstrings: L('Ischios', 'Hamstrings'), adductors: L('Adducteurs', 'Adductors'), abductors: L('Abducteurs', 'Abductors'), calves: L('Mollets', 'Calves'), hipFlexors: L('Psoas', 'Hip flexors'), neck: L('Cou', 'Neck'), cardio: 'Cardio' })[m]
export const equipName = (e: typeof EQUIPMENT[number]) => ({ barbell: L('Barre', 'Barbell'), dumbbell: L('Haltères', 'Dumbbells'), kettlebell: 'Kettlebell', machine: 'Machine', cable: L('Poulie', 'Cable'), smith: 'Smith', bodyweight: L('Poids du corps', 'Bodyweight'), band: L('Élastique', 'Band'), bench: L('Banc', 'Bench'), pullupBar: L('Barre de traction', 'Pull-up bar'), dipBars: L('Barres à dips', 'Dip bars'), ezBar: L('Barre EZ', 'EZ bar'), trapBar: 'Trap bar', ball: L('Ballon', 'Ball'), plate: L('Disque', 'Plate'), rings: L('Anneaux', 'Rings'), cardio: 'Cardio', other: L('Autre', 'Other'), landmine: 'Landmine', straps: L('Sangles', 'Straps'), sandbag: 'Sandbag', sled: L('Traîneau', 'Sled'), roller: L('Rouleau', 'Foam roller'), reformer: L('Reformer', 'Reformer'), bosu: 'BOSU', club: L('Massue ou mace', 'Club or mace'), bag: L('Sac de frappe', 'Punching bag') })[e]
export function TrainPage() {
  const heavy = useHeavy(), s = useSource(), today = s.today, routines = useList('routine'), done = useWorkouts(), active = useList('workout').some(w => w.data.active), p = useProfile(), { nameOf } = useExercises(), planned = plannedFor(s.plan, today, done), week = range(startOfWeek(today, p.weekStart), addDays(startOfWeek(today, p.weekStart), 6)), recent = useList('workout').filter(w => !w.data.active).sort((a, b) => byDate(b.data, a.data)).slice(0, 5), [move, setMove] = useState<string | null>(null), [opts, setOpts] = useState(false)
  const todays = planned.ids.flatMap(id => { const r = routines.find(x => x.id === id); return r ? [r] : [] }), did = done.filter(w => w.date === today)
  return <Page title={L('Sport', 'Training')} right={<><Icon label={L('Réglages de la séance', 'Workout settings')} onClick={() => setOpts(true)}><SlidersHorizontal size={21} /></Icon><Icon label={L('Calendrier', 'Calendar')} onClick={() => go('/calendar')}><CalendarDays /></Icon></>}>
    <section className="card"><div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', textAlign: 'center', gap: '.2rem' }}>{week.map(d => { const w = done.some(x => x.date === d), pd = plannedFor(s.plan, d, done), pl = !w && d >= today && pd.ids.length > 0 && (pd.from !== 'rotation' || d === today); return <div key={d} className="stack" style={{ gap: '.3rem', justifyItems: 'center' }}><span className={`small ${d === today ? 'b' : 'soft'}`}>{weekdayName(weekdayOf(d), 'narrow').toUpperCase()}</span><span aria-label={`${dayName(d)}: ${w ? L('séance faite', 'done') : pl ? L('prévu', 'planned') : L('repos', 'rest')}`} style={{ width: '2rem', height: '2rem', borderRadius: '.7rem', display: 'grid', placeItems: 'center', background: w ? 'var(--act)' : 'transparent', color: w ? 'var(--on-act)' : 'var(--soft)', border: pl ? '2px dashed var(--act)' : w ? 0 : '2px solid var(--line)' }}>{w ? <Check size={17} strokeWidth={3} /> : <small className="tn">{+d.slice(8)}</small>}</span></div> })}</div><StreakLine /></section>
    {active ? <Btn k="p" wide onClick={() => go('/session')}><Play size={18} />{L('Reprendre la séance', 'Resume the workout')}</Btn> : <>
      {todays.map(r => <section className="card stack" key={r.id}><div className="row"><div className="grow"><h2 style={{ fontSize: '1.3rem' }}>{r.data.name}</h2><p className="soft small">{did.some(w => w.routineId === r.id) ? L('Faite aujourd’hui', 'Done today') : L('Prévue aujourd’hui', 'Planned today')}, {L(`${r.data.items.length} exercice${r.data.items.length > 1 ? 's' : ''}`, `${r.data.items.length} exercise${r.data.items.length > 1 ? 's' : ''}`)}</p></div><Icon label={L('Déplacer', 'Move')} onClick={() => setMove(r.id)}><Repeat2 /></Icon></div>{r.data.notes && <p className="small soft" style={{ whiteSpace: 'pre-wrap' }}>{r.data.notes}</p>}<p className="small">{r.data.items.map(i => nameOf(i.exerciseId)).join(', ')}</p><Btn {...(did.some(w => w.routineId === r.id) ? {} : { k: 'p' as const })} onClick={() => { wakeSound(); startWorkout(r.id) }}><Play size={18} />{L('Commencer', 'Start')}</Btn></section>)}
      {!todays.length && <section className="card stack"><p>{L('Pas de séance prévue aujourd’hui.', 'No workout planned today.')}</p><div className="row wrap">{routines.filter(r => !r.data.archived).slice(0, 4).map(r => <Btn sm k="t" key={r.id} onClick={() => { wakeSound(); startWorkout(r.id) }}>{r.data.name}</Btn>)}<Btn sm onClick={() => { wakeSound(); startWorkout() }}>{L('Séance libre', 'Free workout')}</Btn></div></section>}</>}
    <PickUpCard /><LightAdvice />
    <div className="row"><Btn k="t" className="grow" onClick={() => go('/build')}><Sparkles size={18} />{L('Me créer une séance', 'Make me a workout')}</Btn><Btn k="t" className="grow" onClick={() => go('/write')}><Mic size={18} />{L('Dicter ma séance', 'Say my workout')}</Btn></div>
    <h2 className="sec">{L('Mes séances types', 'My routines')}<Btn sm k="g" onClick={() => go('/routine/new')}><Plus size={17} />{L('Créer', 'Create')}</Btn></h2>
    <RoutineList />
    <h2 className="sec">{L('Dernières séances', 'Recent workouts')}</h2>
    {recent.length ? <div className="list">{recent.map(w => <Item key={w.id} href={`/workout/${w.id}`} title={w.data.name} sub={`${cap(dayName(w.data.date, { weekday: 'short', day: 'numeric', month: 'short' }))} · ${setsOf(w.data)} ${L('séries', 'sets')}`} value={(v => v ? U.kg.s(v, 0) : undefined)(volumeOf(heavy(w.data)))} />)}</div> : <p className="soft">{L('Aucune séance pour l’instant.', 'No workout yet.')}</p>}
    <div className="list">{moduleOn(p, 'coach') && <Item href="/coach" icon={<MessageCircle size={20} />} title={L('Mon coach', 'My coach')} sub={L('Des réponses à partir de tes données', 'Answers from your own data')} />}<Item href="/plan" icon={<CalendarDays size={20} />} title={L('Mon planning', 'My plan')} /><Item href="/history" icon={<History size={20} />} title={L('Tout l’historique', 'Full history')} /><Item href="/stats" icon={<Trophy size={20} />} title={L('Progrès', 'Progress')} sub={L('Muscles, force, défis, bilans', 'Muscles, strength, challenges, recaps')} /><Item href="/exercises" icon={<Search size={20} />} title={L('Exercices', 'Exercises')} /><Item href="/gyms" icon={<Weight size={20} />} title={L('Mon matériel', 'My equipment')} /></div>
    {move && <Sheet title={`${L('Déplacer', 'Move')} ${routines.find(r => r.id === move)?.data.name ?? ''}`} onClose={() => setMove(null)}><p className="soft">{L('Seulement cette fois, ton planning ne change pas.', 'Just this once, your plan stays the same.')}</p><div className="list">{range(addDays(today, 1), addDays(today, 6)).map(d => <Item key={d} title={cap(dayName(d))} onClick={() => { movePlanned(s.plan, move, today, d, planned.ids); setMove(null) }} />)}<Item title={L('La sauter', 'Skip it')} onClick={() => { movePlanned(s.plan, move, today, null, planned.ids); setMove(null) }} /></div></Sheet>}
    {opts && <SessionOptions onClose={() => setOpts(false)} />}
  </Page>
}

export function HistoryPage() {
  const heavy = useHeavy(), l = useList('workout').filter(w => !w.data.active).sort((a, b) => byDate(b.data, a.data)), today = useToday(), [n, setN] = useState(40), m = new Map<string, typeof l>()
  for (const w of l.slice(0, n)) { const k = w.data.date.slice(0, 7); m.set(k, [...(m.get(k) ?? []), w]) }
  return <Page title={L('Historique', 'History')} parent="/train" right={<><Icon label={L('Écrire une séance', 'Write a workout')} onClick={() => go('/write')}><Pencil size={20} /></Icon><Icon label={L('Noter une séance passée', 'Log a past workout')} onClick={() => logPast(today)}><Plus /></Icon></>}>{l.length ? <>{[...m].map(([k, ws]) => <div key={k} className="stack" style={{ gap: '.5rem' }}><h2 className="sec">{cap(dayName(`${k}-01`, { month: 'long', year: 'numeric' }))}</h2><div className="list">{ws.map(w => <Item key={w.id} href={`/workout/${w.id}`} title={w.data.name} sub={`${cap(dayName(w.data.date, { weekday: 'long', day: 'numeric' }))} · ${setsOf(w.data)} ${L('séries', 'sets')}${w.data.durationSec ? ` · ${hm(w.data.durationSec / 60)}` : ''}`} value={(v => v ? U.kg.s(v, 0) : undefined)(volumeOf(heavy(w.data)))} />)}</div></div>)}{l.length > n && <Btn onClick={() => setN(n + 60)}>{L('Plus ancien', 'Older')}</Btn>}</> : <Empty>{L('Aucune séance pour l’instant.', 'No workout yet.')}</Empty>}</Page>
}
export function GymsPage() {
  const l = useList('gym'), { ask, toast } = useUi(), [e, setE] = useState<string | null>(null), g = useRec('gym', e ?? undefined)
  const current = (id: string) => save(l.map(x => ({ kind: 'gym' as const, id: x.id, data: { ...x.data, current: x.id === id } })))
  return <Page title={L('Mon matériel', 'My equipment')} parent="/train" right={<Icon label={L('Ajouter un lieu', 'Add a place')} onClick={() => setE(add('gym', { name: l.length ? L('Autre salle', 'Other gym') : L('Ma salle', 'My gym'), ...(({ step: _, smallStep: __, ...x }) => x)(gymDefaults(units())), dumbbells: [], current: !l.length }))}><Plus /></Icon>}><p className="soft">{L('Sert à calculer les disques et à ne proposer que les exercices faisables.', 'Used to work out plates and to suggest only what you can do.')}</p>{l.length ? <div className="list">{l.map(x => <Item key={x.id} title={x.data.name} sub={x.data.current ? L('J’y suis', 'I am here') : undefined} onClick={() => setE(x.id)} chevron />)}</div> : <Empty>{L('Ajoute ta salle avec le bouton +.', 'Add your gym with the + button.')}</Empty>}<Bands />
    {e && g && <Sheet title={g.name} onClose={() => setE(null)}><Field label={L('Nom', 'Name')}><Input value={g.name} onChange={x => x.target.value && put('gym', e, { ...g, name: x.target.value })} /></Field>{!g.current && <Btn k="t" onClick={() => current(e)}>{L('Je m’entraîne ici', 'I train here')}</Btn>}<Field label={`${L('Barre', 'Bar')} (${U.kg.u()})`}><UNum q="kg" value={g.barKg} onValue={v => v != null && put('gym', e, { ...g, barKg: v })} /></Field><p className="b">{L('Paires de disques', 'Pairs of plates')}</p>{[...new Set([...stock().map(x => x.kg), ...g.plates.map(x => x.kg)])].sort((a, b) => b - a).map(kg => { const n = g.plates.find(x => x.kg === kg)?.pairs ?? 0; return <div className="row" key={kg}><span style={{ width: '4.5rem' }} className="tn">{U.kg.s(kg, 2)}</span><Stepper label={U.kg.s(kg, 2)} value={n} max={20} onValue={v => put('gym', e, { ...g, plates: [...g.plates.filter(x => x.kg !== kg), ...(v ? [{ kg, pairs: v }] : [])] })} /></div> })}<Rack key={e} id={e} gym={g} /><label className="row between"><span className="grow">{L('Machines : chiffres propres à cette salle', 'Machines: numbers of this place only')}<small className="soft" style={{ display: 'block' }}>{L('Leurs poids ne se mélangent pas avec ceux d’une autre salle.', 'Their loads never mix with those of another gym.')}</small></span><Switch label={L('Chiffres propres à cette salle', 'Numbers of this place only')} on={!!g.ownMachines} onChange={v => put('gym', e, { ...g, ownMachines: v })} /></label><p className="b">{L('Matériel disponible', 'Available equipment')}</p><div className="chips">{EQUIPMENT.filter(x => !['bodyweight', 'other'].includes(x)).map(x => { const all = g.equipment ?? [...EQUIPMENT], on = all.includes(x); return <Chip key={x} on={on} onClick={() => put('gym', e, { ...g, equipment: on ? all.filter(y => y !== x) : [...all, x] })}>{equipName(x)}</Chip> })}</div><OwnGear id={e} gym={g} /><Btn k="d" onClick={async () => { setE(null); if (await ask({ title: L('Supprimer ce lieu ?', 'Delete this place?'), ok: L('Supprimer', 'Delete'), danger: true })) toast(L('Supprimé', 'Deleted'), remove('gym', e)) }}>{L('Supprimer', 'Delete')}</Btn></Sheet>}</Page>
}
export { oneRm, setProfile }
export { Session } from './session/live.tsx'
export { StartNow } from './session/pickup.tsx'
export { RoutinePage } from './session/routine.tsx'
export { CalendarPage, PlanPage } from './session/plan.tsx'
export { Starters } from './session/starters.tsx'
export { BuildPage } from './session/build.tsx'
export { WorkoutPage } from './session/workout.tsx'
export { StillTraining } from './session/still.tsx'
export { startWorkout }
export { ExercisePage, ExercisesPage, LaddersPage, PickExercise } from './exercises.tsx'
