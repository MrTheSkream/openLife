import { Check, Pencil, Plus, Trash2, Trophy, MessageCircle, Share2 } from 'lucide-react'
import { useState } from 'react'
import type { Workout } from '@openlife/shared/schema.ts'
import { routineFrom } from '@openlife/shared/session.ts'
import { byDate, forRecords, records, sessionsOf, setsOf, volumeOf } from '@openlife/shared/training.ts'
import { moduleOn, useExercises, useHeavy, useProfile, useWorkouts } from '../../lib/derive.ts'
import { L, cap, dayName, fmt, hm } from '../../lib/i18n.ts'
import { U, Ux } from '../../lib/units.ts'
import { Comments } from '../coaching.tsx'
import { go, leave } from '../../lib/router.ts'
import { add, get, put, remove, useRec } from '../../lib/store.ts'
import { Btn, Empty, Field, Icon, Input, Num, Page, Stepper, useUi } from '../../ui/kit.tsx'
import { PickExercise } from '../train.tsx'
import { AutoEnded, RoutineChanges, TimedResult } from './after.tsx'
import { EnergyLine, PulseCard } from './pulse.tsx'
import { Group, SetGrid } from './sets.tsx'
import { recordText, setText, tagColor, typeMark } from './text.tsx'

/** A workout done: what it was, what it beat, and its corrections. */
export function WorkoutPage({ id, fresh, editing }: { id: string, fresh: boolean, editing?: boolean }) {
  const w = useRec('workout', id), heavy = useHeavy(), all = useWorkouts(), { of, nameOf } = useExercises(), p = useProfile(), { ask, toast } = useUi(), [edit, setEdit] = useState(!!editing), [pick, setPick] = useState(false)
  if (!w) return <Page title={L('Séance', 'Workout')} parent="/history"><Empty>{L('Cette séance n’existe plus.', 'This workout no longer exists.')}</Empty></Page>
  const before = forRecords(all, p.recordsFrom).filter(x => byDate(x, w) < 0 && x !== w), prs = w.exercises.flatMap(e => records(e.sets, sessionsOf(e.exerciseId, before), p.oneRm).filter(r => r.what !== 'volume').map(r => ({ n: nameOf(e.exerciseId, e.name), r, u: Ux(e.exerciseId) }))), set = (c: Partial<Workout>) => put('workout', id, { ...(get('workout', id) ?? w), ...c }), shown = edit ? w.exercises : w.exercises.filter(e => e.sets.some(s => s.done))
  return <Page title={fresh ? L('Séance terminée', 'Workout done') : w.name} parent="/history" right={<><Icon label={edit ? L('Fin des modifications', 'Done editing') : L('Modifier', 'Edit')} onClick={() => setEdit(!edit)}>{edit ? <Check /> : <Pencil size={20} />}</Icon><Icon label={L('Supprimer', 'Delete')} onClick={async () => { if (await ask({ title: L('Supprimer cette séance ?', 'Delete this workout?'), ok: L('Supprimer', 'Delete'), danger: true })) { toast(L('Séance supprimée', 'Workout deleted'), remove('workout', id)); leave('/history') } }}><Trash2 size={20} /></Icon></>}>
    {edit ? <section className="card stack"><Field label={L('Nom', 'Name')}><Input value={w.name} onChange={e => e.target.value && set({ name: e.target.value })} /></Field><Field label={L('Date', 'Date')}><Input type="date" value={w.date} onChange={e => e.target.value && set({ date: e.target.value })} /></Field><Field label={L('Durée (min)', 'Duration (min)')}><Num int value={w.durationSec ? Math.round(w.durationSec / 60) : undefined} onValue={v => v && set({ durationSec: Math.min(2880, v) * 60 })} /></Field></section> : <p className="soft">{fresh ? `${w.name}, ${dayName(w.date)}` : cap(dayName(w.date))}{w.light ? ` · ${L('semaine allégée', 'lighter week')}` : ''}</p>}
    <AutoEnded id={id} w={w} />
    <div className="tiles" style={{ gridTemplateColumns: 'repeat(3,1fr)' }}>{[[L('Séries', 'Sets'), String(setsOf(w))], [L('Volume', 'Volume'), `${U.kg.s(volumeOf(heavy(w)), 0)}`], [L('Durée', 'Time'), w.durationSec ? hm(w.durationSec / 60) : '–']].map(([a, b]) => <div className="tile" key={a} style={{ '--c': 'var(--sport)' } as never}><span className="lab">{a}</span><span className="num" style={{ fontSize: '1.15rem' }}>{b}</span></div>)}</div>
    {heavy(w).exercises.some(e => e.bodyKg) && <p className="small soft">{L('Le volume compte ton poids sur les tractions, les dips et les pompes.', 'The volume counts your own weight on pull-ups, dips and push-ups.')}</p>}
    <EnergyLine w={w} /><PulseCard w={w} />
    <TimedResult w={w} />
    {prs.length > 0 && <section className="card"><h2><Trophy size={18} style={{ verticalAlign: '-3px' }} color="var(--ok)" /> {L('Records battus', 'Records beaten')}</h2>{prs.map((x, i) => <p key={i}>{x.n} : <b>{recordText(x.r, x.u)}</b> <span className="soft">({L('avant', 'was')} {recordText({ what: x.r.what, value: x.r.was }, x.u)})</span></p>)}</section>}
    {fresh && !edit && <RoutineChanges w={w} />}
    {shown.map(e => { const k = w.exercises.indexOf(e); return <section className="card stack" key={k} style={{ gap: '.5rem' }}><div className="row"><a href={`#/exercise/${e.exerciseId}`} className="grow b" style={{ color: 'inherit', textDecoration: 'none' }}>{e.group && <span className="tag" style={{ marginRight: '.35rem' }}>{e.group}</span>}{nameOf(e.exerciseId, e.name)}</a>{edit && <Icon label={L('Retirer', 'Remove')} onClick={() => set({ exercises: w.exercises.filter((_, x) => x !== k) })}><Trash2 size={18} /></Icon>}</div>
      {edit ? <SetGrid e={e} ex={of(e.exerciseId)} onSets={f => { const l = get('workout', id)?.exercises ?? w.exercises; set({ exercises: l.map((x, y) => y === k ? { ...x, sets: f(x.sets) } : x) }) }} /> : <p className="soft tn">{e.sets.filter(s => s.done).map((s, i) => <span key={i} className="tag" style={{ marginRight: '.3rem', display: 'inline-block', marginBottom: '.3rem', ...(s.color ? { boxShadow: `inset 0 -3px ${tagColor(s.color)}` } : {}) }}>{s.type !== 'work' ? `${typeMark(s.type, 0)} ` : ''}{setText(s, of(e.exerciseId)?.measure, Ux(e.exerciseId))}{s.failure ? L(' à fond', ' to the limit') : ''}{s.hr ? <span style={{ color: 'var(--heart)' }}> {s.hr} bpm</span> : null}</span>)}</p>}
      {edit && <Group label={L('Repos', 'Rest')}><Stepper label={L('Repos', 'Rest')} value={e.restSec ?? 90} step={15} max={900} unit="s" onValue={v => set({ exercises: w.exercises.map((x, y) => y === k ? { ...x, restSec: v } : x) })} /></Group>}{e.note && <p className="small soft">{e.note}</p>}</section> })}
    {edit && <Btn onClick={() => setPick(true)}><Plus size={18} />{L('Ajouter un exercice', 'Add an exercise')}</Btn>}{w.notes && !edit && <p className="card">{w.notes}</p>}{edit && <Field label={L('Notes', 'Notes')}><textarea className="in" value={w.notes ?? ''} onChange={e => set({ notes: e.target.value })} /></Field>}
    {edit && <Btn k="p" wide onClick={() => setEdit(false)}>{L('C’est bon', 'Done')}</Btn>}
    {fresh && <Btn k="p" wide onClick={() => go('/', true)}>{L('Retour à ma journée', 'Back to my day')}</Btn>}
    {!edit && <Comments workoutId={id} />}
    {!edit && setsOf(w) > 0 && moduleOn(p, 'coach') && <Btn onClick={() => go(`/coach/new?workout=${id}&ask=${encodeURIComponent(L('Que penses-tu de cette séance ?', 'What do you think of this workout?'))}`)}><MessageCircle size={18} />{L('Demander l’avis du coach', 'Ask the coach about it')}</Btn>}
    {!edit && <Btn onClick={() => go(`/share/workout/${id}`)}><Share2 size={18} />{L('Image à partager', 'Image to share')}</Btn>}
    {!edit && setsOf(w) > 0 && <Btn onClick={() => { const rid = add('routine', routineFrom(w)); toast(L('Séance type créée', 'Routine created')); go(`/routine/${rid}`) }}>{L('En faire une séance type', 'Make it a routine')}</Btn>}
    {pick && <PickExercise onClose={() => setPick(false)} onPick={e => { set({ exercises: [...w.exercises, { exerciseId: e.id, name: nameOf(e.id, e.name), sets: [{ type: 'work', done: true }] }] }); setPick(false) }} />}
  </Page>
}
