import { CircleHelp, Eraser, Search, Sparkles, StickyNote } from 'lucide-react'
import { useDeferredValue, useEffect, useMemo, useState } from 'react'
import { newId, type Exercise, type Workout } from '@openlife/shared/schema.ts'
import { routineFrom, tidy } from '@openlife/shared/session.ts'
import { barOf } from '@openlife/shared/loads.ts'
import { exercisesOf, readWorkout, type TextItem } from '@openlife/shared/worktext.ts'
import { useExercises, useToday, useWorkouts } from '../../lib/derive.ts'
import { L, cap } from '../../lib/i18n.ts'
import { gearOf } from '../../lib/loads.ts'
import { go } from '../../lib/router.ts'
import { save, useList, type Edit } from '../../lib/store.ts'
import { U, Ux } from '../../lib/units.ts'
import { Figure } from '../../ui/Figure.tsx'
import { Btn, Chip, Field, Input, Item, Num, Page, Sheet, useUi } from '../../ui/kit.tsx'
import { Dictate } from '../food/voice.tsx'
import { Why } from '../progress/common.tsx'
import { PickExercise } from '../train.tsx'
import { secs, summary } from './text.tsx'
import './session.css'

const DRAFT = 'ol.write', draft = () => { try { return localStorage.getItem(DRAFT) ?? '' } catch { return '' } }
const example = () => L(`Développé couché 3x8 ${U.imperial('kg') ? '175' : '80'}\nTractions 10 8 6\nCurl haltères 3x12 ${U.imperial('kg') ? '30' : '14'} @8\nGainage 3x45s\nCourse 20 min 3,5 ${U.km.u()}`, `Bench press 3x8 ${U.imperial('kg') ? '175' : '80'}\nPull-ups 10 8 6\nDumbbell curls 3x12 ${U.imperial('kg') ? '30' : '14'} @8\nPlank 3x45s\nRun 20 min 3.5 ${U.km.u()}`)
/** What becomes of a line: an exercise that exists, a new one, or nothing. */
type Choice = { id: string } | 'new' | 'out'
/** A whole workout typed or pasted as words. It is read while it is written; nothing is saved before the button. */
export function WritePage({ day }: { day?: string | undefined }) {
  const today = useToday(), { all, of, nameOf } = useExercises(), done = useWorkouts(), { toast } = useUi(), [text, setText] = useState(draft), slow = useDeferredValue(text), [choice, setChoice] = useState<Record<string, Choice>>({}), [open, setOpen] = useState<string | null>(null), [date, setDate] = useState<string | null>(day ?? null), [name, setName] = useState<string | null>(null), [min, setMin] = useState<number | undefined>()
  useList('exercisePref') // units
  useEffect(() => { try { if (text.trim()) localStorage.setItem(DRAFT, text); else localStorage.removeItem(DRAFT) } catch { /* private window */ } }, [text])
  const used = useMemo(() => { const c = new Map<string, number>(); for (const w of done) for (const e of w.exercises) c.set(e.exerciseId, (c.get(e.exerciseId) ?? 0) + 1); return c }, [done])
  const r = useMemo(() => readWorkout(slow, { all, today, used, unitOf: id => Ux(id ?? undefined).units().kg, miles: U.imperial('m'), barKgOf: id => barOf(gearOf(id, of(id)))?.barKg, chosen: Object.fromEntries(Object.entries(choice).flatMap(([k, c]) => c === 'out' ? [] : [[k, c === 'new' ? null : c.id]])) }), [slow, all, today, used, choice])
  const fate = (i: TextItem): Choice => choice[i.key] ?? (i.exerciseId ? { id: i.exerciseId } : 'new'), kept = r.items.filter(i => fate(i) !== 'out' && i.sets.length), at = date ?? r.date ?? today, title = name ?? r.name ?? '', shown = r.items.find(i => i.key === open), pick = (k: string, c: Choice) => { setChoice({ ...choice, [k]: c }); setOpen(null) }
  /** The workout as it would be saved, and the exercises to create with it. */
  const build = () => {
    const made = new Map<string, { id: string, data: Exercise }>()
    const exercises = exercisesOf(kept, i => { const f = fate(i); if (f === 'out') return null; if (f !== 'new') return { id: f.id, name: nameOf(f.id, i.name) }; let m = made.get(i.key); if (!m) made.set(i.key, m = { id: `my-${newId()}`, data: { name: cap(i.name || L('Exercice', 'Exercise')).slice(0, 120), primary: [], secondary: [], equipment: [i.sets.some(s => s.kg) ? 'other' : 'bodyweight'], measure: i.measure } }); return { id: m.id, name: m.data.name } })
    const w: Workout = tidy({ date: at, name: title.trim() || L('Séance', 'Workout'), exercises, notes: r.notes.join('\n').slice(0, 3000) || undefined, durationSec: min ? min * 60 : r.durationSec })
    return { w, extra: [...made.values()].map(({ id, data }): Edit => ({ kind: 'exercise', id, data })) }
  }
  const leave = () => { setText(''); try { localStorage.removeItem(DRAFT) } catch { /* private window */ } }
  const keep = () => { const { w, extra } = build(), id = newId(), undo = save([...extra, { kind: 'workout', id, data: w }]); leave(); toast(L('Séance enregistrée', 'Workout saved'), undo); go(`/workout/${id}`, true) }
  const routine = () => { const { w, extra } = build(), id = newId(), x = routineFrom(w); x.items = x.items.map((i, k) => ({ ...i, sets: i.sets.map((s, n) => { const top = kept[k]?.sets[n]?.repsMax; return top ? { ...s, repsMax: top } : s }) })); const undo = save([...extra, { kind: 'routine', id, data: x }]); leave(); toast(L('Séance type créée', 'Routine created'), undo); go(`/routine/${id}`, true) }
  const kg = U.kg.u(), km = U.km.u(), doubts = kept.filter(i => !i.sure || i.doubt || fate(i) === 'new').length
  return <Page title={L('Écrire ou dicter une séance', 'Write or say a workout')} parent="/train">
    <Field label={L('Écris ou colle ta séance, comme elle te vient', 'Type or paste your workout, any way you like')}><textarea className="in" style={{ minHeight: '11rem', lineHeight: 1.6 }} value={text} placeholder={example()} autoCapitalize="sentences" spellCheck={false} onChange={e => setText(e.target.value)} /></Field>
    <Dictate train text={text} onText={setText} />
    {text.trim() ? <Btn sm k="g" style={{ justifySelf: 'start' }} onClick={() => { const was = text; setText(''); setChoice({}); toast(L('Texte effacé', 'Text cleared'), () => setText(was)) }}><Eraser size={17} />{L('Effacer', 'Clear')}</Btn> : <Btn k="t" onClick={() => setText(example())}><Sparkles size={18} />{L('Essayer avec un exemple', 'Try an example')}</Btn>}
    <Why title={L('Ce que tu peux écrire', 'What you can write')}><p>{L('En français ou en anglais. Un exercice par ligne, ou plusieurs séparés par « / ». Les séries dans l’ordre qui te plaît :', 'In English or French. One exercise per line, or several split by “/”. Sets in any order you like:')}</p><ul style={{ margin: 0, paddingLeft: '1.2rem', display: 'grid', gap: '.2rem' }}>{[L(`3x8 80 ${kg}, puis 1x6 85`, `3x8 80 ${kg}, then 1x6 85`), L('80x8, 85x6, 90x4 (poids puis répétitions)', '80x8, 85x6, 90x4 (load then reps)'), L(`10 8 6 à 60 ${kg}`, `10 8 6 at 60 ${kg}`), L(`3x45s, 20 min, 5 ${km} en 25:30`, `3x45s, 20 min, 5 ${km} in 25:30`), L('@8 ou RPE 8, RIR 2, 3xmax', '@8 or RPE 8, RIR 2, 3xmax'), L(`+10 ${kg} de lest, −20 ${kg} d’aide, par jambe`, `+10 ${kg} added, −20 ${kg} help, per leg`), L('échauffement, dégressive, repos 2 min', 'warm-up, drop set, rest 2 min'), L(`4x10 à 10 ${kg} de chaque côté (la barre est ajoutée)`, `4x10 at 10 ${kg} per side (the bar is added)`), L('J’ai fait 10, 8, 6, 6 (sous ce qui était prévu)', 'I did 10, 8, 6, 6 (under what was planned)'), L('Des titres : Échauffement, Séance, Circuit', 'Titles: Warm-up, Workout, Circuit'), L('A1 et A2 devant deux lignes : un superset', 'A1 and A2 before two lines: a superset'), L('Sur la première ligne : Push lundi 1h10', 'On the first line: Push monday 1h10')].map(x => <li key={x}>{x}</li>)}</ul></Why>
    {r.items.length > 0 && <><h2 className="sec">{L('Ce que j’ai compris', 'What I understood')}{doubts > 0 && <span className="tag" style={{ background: 'var(--food-soft)', color: 'var(--food)' }}>{L(`${doubts} à vérifier`, `${doubts} to check`)}</span>}</h2>
      <div className="list">{r.items.map((i, k) => { const f = fate(i), ex = typeof f === 'object' ? of(f.id) : undefined, out = f === 'out', u = Ux(ex?.id), look = !out && (!i.sure || i.doubt), extra = [i.group && `Superset ${i.group}`, i.restSec && `${L('repos', 'rest')} ${secs(i.restSec)}`, i.sets.some(s => s.rir != null) && `RIR ${[...new Set(i.sets.flatMap(s => s.rir ?? []))].join(', ')}`, i.tempo && `Tempo ${i.tempo}`, i.barKg && L(`barre de ${u.kg.s(i.barKg)} comprise`, `${u.kg.s(i.barKg)} bar included`), i.note].filter(Boolean).join(' · ')
        return <button type="button" key={k} className="item" style={{ alignItems: 'start', ...(out ? { opacity: .5 } : {}) }} aria-label={L(`Changer ${i.name}`, `Change ${i.name}`)} onClick={() => setOpen(i.key)}>{ex ? <Figure ex={ex} still size={50} /> : <span style={{ width: 50, height: 50, borderRadius: '.8rem', background: 'var(--bg)', display: 'grid', placeItems: 'center', flex: 'none' }}><CircleHelp size={22} className="soft" /></span>}
          <span className="t"><b>{ex ? nameOf(ex.id) : cap(i.name)}</b>{out ? <small>{L('Laissé de côté', 'Left out')}</small> : <><span style={{ display: 'block' }} className="tn">{i.sets.length ? <>{summary(i.sets.map(s => ({ ...s, done: false })), ex?.measure ?? i.measure, u) || <>{summary(i.sets.map(s => ({ ...s, type: 'work' as const, done: false })), ex?.measure ?? i.measure, u)}<span className="soft"> · {L('échauffement seulement', 'warm-up only')}</span></>}{i.sets.some(s => s.type === 'work') && i.sets.some(s => s.type === 'warmup') && <span className="soft"> + {L(`${i.sets.filter(s => s.type === 'warmup').length} d’échauffement`, `${i.sets.filter(s => s.type === 'warmup').length} warm-up`)}</span>}</> : <span className="bad">{L('Je n’ai pas lu de série : elle ne sera pas gardée.', 'I could not read a set: this will not be kept.')}</span>}</span>{extra && <small>{extra}</small>}{ex && !i.sure && <small>{L('Tu as écrit', 'You wrote')} « {i.name} »</small>}</>}</span>
          {!out && (f === 'new' ? <span className="tag" style={{ background: 'var(--act-soft)', color: 'var(--act)' }}>{L('Nouveau', 'New')}</span> : look && <span className="tag" style={{ background: 'var(--food-soft)', color: 'var(--food)' }}>{L('À vérifier', 'Check')}</span>)}</button> })}</div>
      <p className="small soft">{L('Touche une ligne pour changer l’exercice. Pour les chiffres, corrige le texte.', 'Tap a line to change the exercise. For the numbers, correct the text.')}</p></>}
    {r.notes.length > 0 && <p className="row small soft" style={{ alignItems: 'start', gap: '.4rem' }}><StickyNote size={16} style={{ flex: 'none', marginTop: 2 }} />{L('Gardé en note', 'Kept as a note')} : {r.notes.join(' / ')}</p>}
    {kept.length > 0 && <><section className="card stack"><Field label={L('Nom', 'Name')}><Input value={title} maxLength={120} placeholder={L('Séance', 'Workout')} onChange={e => setName(e.target.value)} /></Field><div className="row" style={{ alignItems: 'start' }}><div className="grow"><Field label={L('Date', 'Date')}><Input type="date" max={today} value={at} onChange={e => e.target.value && setDate(e.target.value)} /></Field></div><div style={{ width: '7.5rem' }}><Field label={L('Durée (min)', 'Duration (min)')}><Num int value={min ?? (r.durationSec ? Math.round(r.durationSec / 60) : undefined)} onValue={v => setMin(v ? Math.min(1440, v) : undefined)} /></Field></div></div></section>
      <Btn k="p" wide onClick={keep}>{L('Enregistrer la séance', 'Save the workout')}</Btn><Btn onClick={routine}>{L('En faire plutôt une séance type', 'Make it a routine instead')}</Btn></>}
    {shown && <Choose i={shown} now={fate(shown)} onPick={c => pick(shown.key, c)} onClose={() => setOpen(null)} />}</Page>
}
function Choose({ i, now, onPick, onClose }: { i: TextItem, now: Choice, onPick: (c: Choice) => void, onClose: () => void }) {
  const { of, nameOf } = useExercises(), [search, setSearch] = useState(false), id = typeof now === 'object' ? now.id : null, l = [...new Set([...(id ? [id] : []), ...(i.exerciseId ? [i.exerciseId] : []), ...i.others])].filter(x => of(x)).slice(0, 6)
  if (search) return <PickExercise onClose={() => setSearch(false)} onPick={e => onPick({ id: e.id })} />
  return <Sheet title={`« ${i.name} »`} onClose={onClose}>{l.length > 0 && <div className="list">{l.map(x => <Item key={x} icon={<Figure ex={of(x)!} still size={52} />} title={nameOf(x)} right={x === id ? <span className="ok b">{L('choisi', 'chosen')}</span> : undefined} onClick={() => onPick({ id: x })} />)}</div>}
    <Btn onClick={() => setSearch(true)}><Search size={18} />{L('Chercher un autre exercice', 'Search another exercise')}</Btn><div className="chips"><Chip on={now === 'new'} onClick={() => onPick('new')}>{L('Créer cet exercice', 'Create this exercise')}</Chip><Chip on={now === 'out'} onClick={() => onPick(now === 'out' ? (i.exerciseId ? { id: i.exerciseId } : 'new') : 'out')}>{now === 'out' ? L('Laissé de côté', 'Left out') : L('Laisser de côté', 'Leave out')}</Chip></div></Sheet>
}
