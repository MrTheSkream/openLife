import { ArrowDown, ArrowUp, CheckCheck, ChevronLeft, ChevronRight, Dumbbell, KeyRound, Link2, MapPin, MoreHorizontal, Pause, Pin, Play, Plus, Repeat2, SlidersHorizontal, Trash2, Trophy, X } from 'lucide-react'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import type { CatalogExercise } from '@openlife/shared/exercises.ts'
import type { DoneSet, RoutineItem, Workout } from '@openlife/shared/schema.ts'
import { restAfter } from '@openlife/shared/live.ts'
import { elapsedSec, goOn, joining, nearRecord, pauseWorkout, ownNumbers, sessionExercise, sessionsAt, setRecords, standIn, tidy } from '@openlife/shared/session.ts'
import { counts, emptyBar, grain, forRecords, inUnitOf, loadNear, loadStep, nextTarget, plates, stepOf, volumeOf } from '@openlife/shared/training.ts'
import { gymDefaults } from '@openlife/shared/units.ts'
import { barOf } from '@openlife/shared/loads.ts'
import { cue, wakeSound } from '../../lib/cues.ts'
import { useExercises, useHeavy, useProfile, useWorkouts } from '../../lib/derive.ts'
import { L, clock } from '../../lib/i18n.ts'
import { native } from '../../lib/native.ts'
import { pulseAt, usePulse } from '../../lib/strap.ts'
import { U, Ux, units } from '../../lib/units.ts'
import { gearOf } from '../../lib/loads.ts'
import { go } from '../../lib/router.ts'
import { get, list, put, remove, useList } from '../../lib/store.ts'
import { addRest, dropOver, startRest, stopRest, useOver, useRest } from '../../lib/timer.ts'
import { Figure } from '../../ui/Figure.tsx'
import { Btn, Chip, Empty, Field, Icon, Input, Item, Page, Sheet, Stepper, Switch, useUi } from '../../ui/kit.tsx'
import { UStepper } from '../../ui/units.tsx'
import { PickExercise } from '../train.tsx'
import { ExerciseInfo, UnitChoice } from '../exercises.tsx'
import { RepRecords } from './after.tsx'
import { SessionOptions } from './options.tsx'
import { PlayerPage } from './player.tsx'
import { Group, SetGrid, type OnSets } from './sets.tsx'
import { claim, exerciseOf, finishNow } from './start.ts'
import { nearText, reasonText, recordLine, secs, setText, summary } from './text.tsx'

export const LETTERS = 'ABCDEFGH'
type Ex = Workout['exercises'][number]

/** Keeps the screen on while a session is open. */
export function useAwake() {
  useEffect(() => { let l: WakeLockSentinel | null = null; const on = () => { if (!document.hidden) navigator.wakeLock?.request('screen').then(x => { l = x }, () => {}) }; on(); document.addEventListener('visibilitychange', on); return () => { document.removeEventListener('visibilitychange', on); void l?.release() } }, [])
}
function RestBar() {
  const r = useRest(), o = useOver(), [, tick] = useState(0)
  useEffect(() => { if (!r && !o) return; const i = setInterval(() => tick(x => x + 1), 250); return () => clearInterval(i) }, [r, o])
  // Past ten minutes it says nothing about the workout any more.
  if (!r && o && Date.now() - o.since < 600000) return <div style={{ position: 'fixed', zIndex: 30, left: 0, right: 0, bottom: 0, background: 'var(--ink)', color: 'var(--card)', padding: '.7rem 1rem calc(var(--sb) + .7rem)' }} role="timer" aria-label={L('Repos dépassé', 'Past the rest')}><div className="row" style={{ maxWidth: '44rem', margin: '0 auto' }}><span className="num" style={{ fontSize: '1.9rem', minWidth: '4.6rem' }}>+{clock((Date.now() - o.since) / 1000)}</span><span className="grow small">{L('Repos terminé', 'Rest is over')}{o.next && <><br />{o.next}</>}</span><button className="ib" aria-label={L('Masquer', 'Hide')} onClick={dropOver}><X /></button></div></div>
  if (!r) return null
  const left = Math.max(0, (r.end - Date.now()) / 1000)
  return <div style={{ position: 'fixed', zIndex: 30, left: 0, right: 0, bottom: 0, background: 'var(--ink)', color: 'var(--card)', padding: '.7rem 1rem calc(var(--sb) + .7rem)' }} role="timer" aria-label={L('Repos', 'Rest')}><div style={{ position: 'absolute', inset: 0, background: 'var(--act)', opacity: .35, transformOrigin: 'left', transform: `scaleX(${left / r.total})` }} /><div className="row" style={{ position: 'relative', maxWidth: '44rem', margin: '0 auto' }}><span className="num" style={{ fontSize: '1.9rem', minWidth: '4.6rem' }}>{clock(left)}</span><span className="grow small">{r.next}</span><button className="ib b" onClick={() => addRest(-15)}>−15</button><button className="ib b" onClick={() => addRest(15)}>+15</button><button className="ib" aria-label={L('Passer le repos', 'Skip the rest')} onClick={stopRest}><X /></button></div></div>
}
const useElapsed = (w: Workout) => { const [, t] = useState(0); useEffect(() => { const i = setInterval(() => t(x => x + 1), 1000); return () => clearInterval(i) }, []); return w.start ? Math.max(0, elapsedSec(w, new Date())) : 0 }

/** A record is told where it is made, at the tick. */
export function Party({ title, lines, onClose }: { title: string, lines: string[], onClose: () => void }) {
  const close = useRef(onClose); close.current = onClose
  useEffect(() => { const i = setTimeout(() => close.current(), 3400); return () => clearTimeout(i) }, [title, lines])
  const c = ['--act', '--food', '--ok', '--sleep', '--heart', '--water']
  return <div className="party" role="status">{Array.from({ length: 26 }, (_, i) => { const a = i / 26 * Math.PI * 2, d = 130 + (i * 47) % 120; return <i key={i} style={{ '--c': `var(${c[i % c.length]})`, '--x': `${Math.round(Math.cos(a) * d)}px`, '--y': `${Math.round(Math.sin(a) * d * 1.3)}px`, '--r': `${(i * 97) % 540}deg` } as CSSProperties} /> })}<div onClick={onClose}><span className="cup"><Trophy size={34} /></span><h2>{L('Nouveau record', 'New record')}</h2><p className="b">{title}</p>{lines.map(l => <p key={l}>{l}</p>)}</div></div>
}
export const stock = () => gymDefaults(units()).plates
function Plates({ kg, id, onClose }: { kg: number, id: string, onClose: () => void }) {
  const u = Ux(id), gear = gearOf(id), here = gear.unit === gear.mine ? gear.gym : undefined, own = gymDefaults(u.units()), stock = barOf(gear)?.plates ?? own.plates, [t, setT] = useState(kg), bars: [string, number][] = [[L('Barre', 'Bar'), here?.barKg ?? own.barKg], ['EZ', here?.ezBarKg ?? own.ezBarKg], ['Trap', here?.trapBarKg ?? own.trapBarKg], ['Smith', here?.smithKg ?? own.smithKg]], [b, setB] = useState(0), r = plates(t, bars[b]![1], stock)
  return <Sheet title={L('Quels disques ?', 'Which plates?')} onClose={onClose}><UStepper q="kg" u={u} label={L('Poids total', 'Total weight')} value={t} step={[2.5, 5]} onValue={setT} /><div className="chips">{bars.map(([n, w], i) => <Chip key={n} on={b === i} onClick={() => setB(i)}>{n} {u.kg.s(w, 1)}</Chip>)}</div><div className="row" style={{ justifyContent: 'center', gap: 3, minHeight: '7rem' }}><div style={{ width: '3rem', height: 9, background: 'var(--fig-prop)', borderRadius: 4 }} />{r.side.map((x, i) => <div key={i} className="num" style={{ width: '2.3rem', height: `${3.2 + Math.min(25, x) / 25 * 3.8}rem`, background: 'var(--act)', color: 'var(--on-act)', borderRadius: 7, display: 'grid', placeItems: 'center', fontSize: '.85rem' }}>{u.kg.n(x, 2)}</div>)}<div style={{ width: '1.4rem', height: 9, background: 'var(--fig-prop)', borderRadius: 4 }} /></div><p style={{ textAlign: 'center' }}>{r.side.length ? `${L('De chaque côté', 'Each side')} : ${r.side.map(x => u.kg.n(x, 2)).join(' + ')} ${u.kg.u()}` : L('Barre seule', 'Empty bar')}{Math.abs(r.reached - t) > 0.02 && <span className="bad"> ({L('au plus près', 'closest')} : {u.kg.s(r.reached, 2)})</span>}</p></Sheet>
}
const past = () => list('workout').map(w => w.data).filter(w => !w.active)
const freshFor = (e: CatalogExercise, gymId: string | undefined, like?: RoutineItem): Ex => joining(e, sessionsAt(e.id, past(), list('gym'), gymId, e), like)

export function Session() {
  const rec = useList('workout').find(w => w.data.active)
  useEffect(() => { if (rec && !localStorage.getItem('ol.session.here')) claim(rec.id) }, [rec?.id])
  if (!rec) return <Page title={L('Séance', 'Workout')} parent="/train"><Empty action={<Btn k="p" onClick={() => go('/train', true)}>{L('Voir mes séances', 'See my workouts')}</Btn>}>{L('Aucune séance en cours.', 'No workout running.')}</Empty></Page>
  return rec.data.timer ? <PlayerPage key={rec.id} id={rec.id} w={rec.data} /> : <Live key={rec.id} id={rec.id} w={rec.data} />
}
function Live({ id, w }: { id: string, w: Workout }) {
  const { of, nameOf } = useExercises(), done = useWorkouts(), gyms = useList('gym'), p = useProfile(), { ask, toast } = useUi(), sec = useElapsed(w), heavy = useHeavy(), pulse = usePulse(), paged = p.training?.view === 'page', count = w.exercises.length
  const [pick, setPick] = useState<'add' | number | null>(null), [menu, setMenu] = useState<number | null>(null), [info, setInfo] = useState<string | null>(null), [bar, setBar] = useState<{ id: string, kg: number } | null>(null), [opts, setOpts] = useState(false), [party, setParty] = useState<{ title: string, lines: string[] } | null>(null), [at, setAt] = useState(() => +(localStorage.getItem('ol.page') ?? 0) || 0)
  const page = Math.max(0, Math.min(count - 1, at)), turn = (n: number) => { const x = Math.max(0, Math.min(count - 1, n)); setAt(x); localStorage.setItem('ol.page', String(x)); if (paged) scrollTo(0, 0) }
  const gym = gyms.find(g => g.id === w.gymId), routine = w.routineId ? get('routine', w.routineId) : undefined
  useAwake(); useList('exercisePref') // the unit of an exercise can change while it is shown
  const now = () => get('workout', id) ?? w, set = (c: Partial<Workout>) => put('workout', id, { ...now(), ...c }), exs = (f: (l: Ex[]) => Ex[]) => { if (get('workout', id)) set({ exercises: f([...now().exercises]) }) }
  const one = (k: number, c: Partial<Ex>) => exs(l => { l[k] = tidy({ ...l[k]!, ...c }); return l }), setsOf = (k: number, exerciseId: string): OnSets => f => exs(l => { const n = l[k]?.exerciseId === exerciseId ? k : l.findIndex(e => e.exerciseId === exerciseId); if (n >= 0) l[n] = { ...l[n]!, sets: f(l[n]!.sets) }; return l })
  const hist = (e: Ex) => sessionsAt(e.exerciseId, done, gyms, w.gymId, of(e.exerciseId)), item = (e: Ex) => routine?.items.find(i => i.exerciseId === e.exerciseId)
  /** For records only: the progression always reads the whole history. */
  const won = (e: Ex) => hist(e).filter(s => !p.recordsFrom || s.date >= p.recordsFrom)
  const nDone = w.exercises.reduce((a, e) => a + e.sets.filter(s => s.done).length, 0), nAll = w.exercises.reduce((a, e) => a + e.sets.length, 0)
  /** Records of the sets just ticked, told once. */
  const cheer = (e: Ex, idx: number[]) => {
    const h = won(e), found = idx.flatMap(i => setRecords(e.sets[i]!, e.sets.filter((s, k) => s.done && k !== i && !(idx.includes(k) && k > i)), h, p.oneRm)), best = new Map(found.map(r => [r.what, r]))
    if (!best.size) return
    const u = Ux(e.exerciseId), lines = [...best.values()].slice(0, 2).map(r => recordLine(r, u)), title = nameOf(e.exerciseId, e.name); setParty({ title, lines }); cue('record', title)
  }
  const spoken = (e: Ex, s?: DoneSet) => { const n = nameOf(e.exerciseId, e.name), u = Ux(e.exerciseId); return !s ? n : [n, s.sec != null && s.reps == null ? L(`${s.sec} secondes`, `${s.sec} seconds`) : s.reps ? L(`${s.reps} répétitions`, `${s.reps} reps`) : '', s.kg ? u.imperial('kg') ? L(`à ${u.kg.n(s.kg)} livres`, `at ${u.kg.n(s.kg)} pounds`) : L(`à ${u.kg.n(s.kg)} kilos`, `at ${u.kg.n(s.kg)} kilos`) : '', s.failure ? L('jusqu’à l’échec', 'to failure') : ''].filter(Boolean).join(', ') }
  const shown = (e: Ex, s?: DoneSet) => `${nameOf(e.exerciseId, e.name)}${s ? `, ${setText(s, of(e.exerciseId)?.measure, Ux(e.exerciseId))}` : ''}`
  const show = (k: number) => { if (paged) turn(k); else document.getElementById(`ex-${k}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }
  /** The strap says how high the heart went. A few seconds later, because it still climbs once the set is over. */
  const pulseOf = (when?: string) => { if (native && when) setTimeout(() => void pulseAt(Date.parse(when)).then(hr => hr && exs(l => l.map(e => ({ ...e, sets: e.sets.map(s => s.at === when ? { ...s, hr } : s) })))), 9000) }
  /** After a set: straight on to a drop set or the partner of a superset, or rest. */
  const after = (k: number, i: number) => {
    if (now().pausedAt) put('workout', id, goOn(now(), new Date()))
    const l = now().exercises, e = l[k]!, s = e.sets[i]!; claim(id); wakeSound(); cheer(e, [i]); pulseOf(s.at)
    const rest = (sec: number, up: { e: Ex, s?: DoneSet }) => startRest(sec, shown(up.e, up.s), spoken(up.e, up.s)), next = e.sets[i + 1]
    if (next?.type === 'drop' && !next.done) { stopRest(); const t = setText(next, of(e.exerciseId)?.measure, Ux(e.exerciseId)); toast(L(`Sans repos : ${t}`, `No rest: ${t}`)); return }
    const mates = e.group ? l.map((x, n) => ({ x, n })).filter(({ x }) => x.group === e.group) : [], mate = mates.find(({ x, n }) => n > k && x.sets[i] && !x.sets[i]!.done)
    if (mate) { show(mate.n); return e.groupRestSec ? rest(e.groupRestSec, { e: mate.x, s: mate.x.sets[i]! }) : stopRest() }
    const more = e.sets.some(y => !y.done) || mates.some(({ x }) => x.sets.some(y => !y.done)), pause = restAfter(e, s, !more, p.training), first = mates.find(({ x }) => x.sets.some(y => !y.done))
    if (first && first.n !== k) { show(first.n); return rest(pause, { e: first.x, s: first.x.sets.find(y => !y.done)! }) }
    const own = e.sets.find((y, n) => n > i && !y.done) ?? e.sets.find(y => !y.done)
    if (own) return rest(pause, { e, s: own })
    const left = l.findIndex((x, n) => n > k && x.sets.some(y => !y.done)), up = left >= 0 ? left : l.findIndex(x => x.sets.some(y => !y.done))
    if (up < 0) { stopRest(); return cue('end') }
    if (paged) turn(up)
    rest(pause, { e: l[up]!, s: l[up]!.sets.find(y => !y.done)! })
  }
  // An assistant changed the workout from a conversation: say so, and rest after a set it ticked.
  const told = useRef(w.asked?.length ? w.asked.at(-1)!.id : '')
  useEffect(() => {
    const l = w.asked ?? [], fresh = l.slice(l.findIndex(x => x.id === told.current) + 1); if (!fresh.length) return
    told.current = l.at(-1)!.id; if (!fresh.some(x => Date.now() - Date.parse(x.at) < 120000)) return
    toast(L('Séance changée par ton assistant', 'Workout changed by your assistant'))
    const last = fresh.findLast(x => x.do.type === 'done' && !x.do.undo)?.do, k = last?.type === 'done' ? w.exercises.findIndex((e, i) => last.exerciseId ? e.exerciseId === last.exerciseId : i === (last.ex ?? 0) - 1) : -1
    if (k >= 0 && last?.type === 'done' && w.exercises[k]!.sets[last.set - 1]?.done) after(k, last.set - 1)
  }, [w.asked])
  const all = (k: number) => { const e = now().exercises[k]!, idx = e.sets.flatMap((s, i) => s.done ? [] : [i]), t = new Date().toISOString(); one(k, { sets: e.sets.map(s => s.done ? s : { ...s, done: true, at: t }) }); wakeSound(); cheer(now().exercises[k]!, idx); toast(L('Tout est coché', 'All ticked'), () => one(k, { sets: now().exercises[k]!.sets.map((s, i) => idx.includes(i) ? tidy({ ...s, done: false, at: undefined }) : s) })) }
  const finish = async () => {
    if (nDone < nAll && !await ask({ title: L('Terminer la séance ?', 'Finish the workout?'), text: L(`${nAll - nDone} séries ne sont pas cochées, elles ne seront pas gardées.`, `${nAll - nDone} sets are not ticked and will not be kept.`), ok: L('Terminer', 'Finish') })) return
    cue('end'); finishNow(id)
  }
  const swap = (k: number, e: CatalogExercise) => exs(l => { const was = l[k]!, i = item(was), x = freshFor(e, w.gymId, i ?? standIn(was)); l[k] = tidy({ ...x, name: nameOf(e.id, e.name), group: was.group, planned: was.planned ?? (i ? was.exerciseId : undefined) }); return l })
  /** Another gym: targets of the exercises not started yet are read again from its own numbers. */
  const moveTo = (gymId: string) => exs(l => { set({ gymId }); return l.map(e => { const i = item(e); return !i || e.sets.some(s => s.done) ? e : { ...sessionExercise(i, e.name, nextTarget(i, sessionsAt(e.exerciseId, done, gyms, gymId, of(e.exerciseId)), w.light)) } }) })

  const card = (e: Ex, k: number) => {
    const u = Ux(e.exerciseId), ex = of(e.exerciseId), h = hist(e), last = h.at(-1), i = item(e), next = e.sets.find(s => !s.done && s.type !== 'warmup'), near = next && nearRecord(next, e.sets.filter(s => s.done), won(e), p.oneRm), pin = gym?.data.exercises?.[e.exerciseId]?.note, left = e.sets.filter(s => !s.done).length
    return <section className="card stack" key={k} id={`ex-${k}`} style={{ scrollMarginTop: '.5rem', gap: '.7rem' }}>
      {paged && ex && <button type="button" onClick={() => setInfo(e.exerciseId)} aria-label={L('Voir le mouvement', 'See the movement')}><Figure ex={ex} /></button>}
      <div className="row">{!paged && <button type="button" onClick={() => setInfo(e.exerciseId)} aria-label={L('Voir le mouvement', 'See the movement')}>{ex ? <Figure ex={ex} still size={56} /> : <Dumbbell />}</button>}<div className="grow"><h2 style={{ fontSize: paged ? '1.3rem' : '1.08rem' }}>{e.group && <span className="tag" style={{ marginRight: '.35rem' }}>{e.group}</span>}{nameOf(e.exerciseId, e.name)}</h2><p className="small soft">{last ? `${L('Dernière fois', 'Last time')} : ${summary(last.sets.filter(s => !last.cycle || s.type === 'work'), ex?.measure, u)}` : L('Première fois', 'First time')}</p></div><Icon label={L('Options', 'Options')} onClick={() => setMenu(k)}><MoreHorizontal /></Icon></div>
      {i && <p className="small" style={{ color: 'var(--act)' }}>{reasonText(nextTarget(i, h, w.light).reason, u)}</p>}
      {(e.tempo || e.repHoldSec) && <p className="row wrap small" style={{ gap: '.4rem' }}>{e.tempo && <span className="tag">Tempo {e.tempo}</span>}{!!e.repHoldSec && <span className="tag">{L(`Tiens ${e.repHoldSec} s à chaque répétition`, `Hold ${e.repHoldSec} s on every rep`)}</span>}</p>}
      {pin && <p className="small row" style={{ gap: '.35rem' }}><Pin size={15} className="soft" />{pin}</p>}{e.note && <p className="small soft">{e.note}</p>}
      <SetGrid live e={e} ex={ex} step={i ? loadStep(i) : inUnitOf(e.exerciseId, () => ex?.equipment.includes('barbell') ? stepOf() : grain())} onSets={setsOf(k, e.exerciseId)} onDone={n => after(k, n)} onMini={(n, x) => { wakeSound(); startRest(now().exercises[k]!.sets[n]!.miniRestSec ?? 15, L(`Encore ${x} mini-série${x > 1 ? 's' : ''}`, `${x} more mini-set${x > 1 ? 's' : ''}`)) }} />
      {near && <p className="small row" style={{ gap: '.35rem', color: near.more <= 0 ? 'var(--ok)' : 'var(--soft)' }}><Trophy size={15} style={{ flex: 'none' }} />{nearText(near, u)}</p>}
      <div className="row wrap" style={{ gap: '.2rem .6rem' }}>{left > 1 && <Btn sm k="g" onClick={() => all(k)}><CheckCheck size={17} />{L('Tout cocher', 'Tick all')}</Btn>}{ex?.equipment.some(x => x === 'barbell' || x === 'ezBar' || x === 'trapBar' || x === 'smith') && <Btn sm k="g" onClick={() => setBar({ id: e.exerciseId, kg: Math.max(0, ...e.sets.filter(s => !s.done).map(s => s.kg ?? 0)) || inUnitOf(e.exerciseId, emptyBar) })}>{L('Quels disques ?', 'Which plates?')}</Btn>}</div>
    </section>
  }
  return <Page bare title={<>{w.name}<small className="soft tn" style={{ display: 'block', fontSize: '.9rem', fontWeight: 560 }}>{clock(sec)} · {nDone}/{nAll} {L('séries', 'sets')} · {U.kg.s(volumeOf(heavy(w)), 0).replace(' ', '\u00a0')}{w.locker && <> · <KeyRound size={13} style={{ verticalAlign: '-2px' }} aria-label={L('Casier', 'Locker')} />&nbsp;{w.locker}</>}{pulse && <span style={{ color: 'var(--heart)' }}> · {'♥\ufe0e'}&nbsp;{pulse}</span>}</small></>} parent="/train" right={<>{!w.pausedAt && <Icon label={L('Mettre en pause', 'Pause')} onClick={() => { stopRest(); put('workout', id, pauseWorkout(now(), new Date())) }}><Pause size={21} /></Icon>}<Icon label={L('Réglages de la séance', 'Workout settings')} onClick={() => setOpts(true)}><SlidersHorizontal size={21} /></Icon><Btn k="p" sm onClick={() => void finish()}>{L('Terminer', 'Finish')}</Btn></>}>
    {w.pausedAt && <section className="card row" role="status"><Pause size={24} color="var(--act)" /><p className="grow"><b>{L('Séance en pause', 'Workout paused')}</b><span className="soft tn" style={{ display: 'block' }}>{L('depuis', 'for')} {clock((Date.now() - Date.parse(w.pausedAt)) / 1000)}</span></p><Btn k="p" sm onClick={() => put('workout', id, goOn(now(), new Date()))}><Play size={17} />{L('Reprendre', 'Resume')}</Btn></section>}
    {w.light && <p className="tag" style={{ justifySelf: 'start' }}>{L('Semaine allégée', 'Lighter week')}</p>}
    {paged && count > 0 ? <><div className="steps" role="group" aria-label={L('Exercices', 'Exercises')}>{w.exercises.map((e, k) => <button type="button" key={k} aria-label={nameOf(e.exerciseId, e.name)} aria-current={k === page} onClick={() => turn(k)}><i><b style={{ width: `${e.sets.length ? e.sets.filter(s => s.done).length / e.sets.length * 100 : 0}%` }} /></i></button>)}</div>
      {card(w.exercises[page]!, page)}
      <div className="row"><Btn className="grow" disabled={!page} onClick={() => turn(page - 1)}><ChevronLeft size={18} />{L('Précédent', 'Previous')}</Btn><Btn className="grow" {...(w.exercises[page]!.sets.every(s => s.done) ? { k: 'p' as const } : {})} disabled={page >= count - 1} onClick={() => turn(page + 1)}>{L('Suivant', 'Next')}<ChevronRight size={18} /></Btn></div></> : w.exercises.map(card)}
    <Btn onClick={() => setPick('add')}><Plus size={18} />{L('Ajouter un exercice', 'Add an exercise')}</Btn><label className="card row"><KeyRound size={20} className="soft" /><span className="grow">{L('Mon casier', 'My locker')}</span><Input value={w.locker ?? ''} maxLength={16} placeholder="42" aria-label={L('Numéro de casier', 'Locker number')} onChange={e => set({ locker: e.target.value || undefined })} style={{ width: '6rem', textAlign: 'center', fontWeight: 650 }} /></label><Field label={L('Notes', 'Notes')}><textarea className="in" value={w.notes ?? ''} onChange={e => set({ notes: e.target.value })} /></Field>
    <Btn k="d" onClick={async () => { if (await ask({ title: L('Abandonner la séance ?', 'Discard the workout?'), text: L('Rien ne sera gardé.', 'Nothing will be kept.'), ok: L('Abandonner', 'Discard'), danger: true })) { stopRest(); toast(L('Séance abandonnée', 'Workout discarded'), remove('workout', id)); go('/train', true) } }}>{L('Abandonner', 'Discard')}</Btn><div style={{ height: '5rem' }} />
    <RestBar />
    {party && <Party {...party} onClose={() => setParty(null)} />}
    {opts && <SessionOptions gymId={w.gymId} onGym={moveTo} onAll={() => { const t = new Date().toISOString(); const was = now(); exs(l => l.map(e => ({ ...e, sets: e.sets.map(s => s.done ? s : { ...s, done: true, at: t }) }))); setOpts(false); toast(L('Tout est coché', 'All ticked'), () => put('workout', id, { ...now(), exercises: was.exercises })) }} onClose={() => setOpts(false)} />}
    {pick != null && <PickExercise onClose={() => setPick(null)} onPick={e => { if (pick === 'add') { exs(l => [...l, { ...freshFor(e, w.gymId), name: nameOf(e.id, e.name) }]); turn(count) } else swap(pick, e); setPick(null) }} />}
    {menu != null && w.exercises[menu] && <ExerciseMenu e={w.exercises[menu]!} k={menu} l={w.exercises} title={nameOf(w.exercises[menu]!.exerciseId, w.exercises[menu]!.name)} backup={(b => b && of(b) ? { name: nameOf(b), go: () => swap(menu, of(b)!) } : undefined)(item(w.exercises[menu]!)?.backupId)} gymId={w.gymId} change={c => one(menu, c)} exs={exs} onAll={() => all(menu)} onReplace={() => setPick(menu)} onMoved={turn} onClose={() => setMenu(null)} />}
    {info && of(info) && <Sheet title={nameOf(info)} onClose={() => setInfo(null)}><ExerciseInfo id={info} /><RepRecords id={info} sheet /><Btn onClick={() => { setInfo(null); go(`/exercise/${info}`) }}>{L('Historique et records', 'History and records')}</Btn></Sheet>}
    {bar && <Plates {...bar} onClose={() => setBar(null)} />}
  </Page>
}
function ExerciseMenu({ e, k, l, title, backup, gymId, change, exs, onAll, onReplace, onMoved, onClose }: { e: Ex, k: number, l: Ex[], title: string, backup?: { name: string, go: () => void }, gymId?: string, change: (c: Partial<Ex>) => void, exs: (f: (l: Ex[]) => Ex[]) => void, onAll: () => void, onReplace: () => void, onMoved: (k: number) => void, onClose: () => void }) {
  const gym = useList('gym').find(g => g.id === gymId), mine = gym?.data.exercises?.[e.exerciseId], ex = exerciseOf(e.exerciseId), then = (f: () => void) => () => { f(); onClose() }
  const move = (d: number) => then(() => { exs(a => { const [x] = a.splice(k, 1); a.splice(k + d, 0, x!); return a }); onMoved(k + d) }), pin = (c: { own?: boolean, note?: string }) => gym && put('gym', gym.id, { ...gym.data, exercises: { ...gym.data.exercises, [e.exerciseId]: tidy({ ...mine, ...c }) } })
  return <Sheet title={title} onClose={onClose}><div className="list">{e.sets.some(s => !s.done) && <Item icon={<CheckCheck size={20} />} title={L('Tout cocher', 'Tick all')} onClick={then(onAll)} />}{backup && <Item icon={<Repeat2 size={20} />} title={`${L('Passer à', 'Switch to')} ${backup.name}`} onClick={then(backup.go)} />}<Item icon={<Repeat2 size={20} />} title={L('Remplacer', 'Replace')} onClick={then(onReplace)} />{k > 0 && <Item icon={<ArrowUp size={20} />} title={L('Monter', 'Move up')} onClick={move(-1)} />}{k < l.length - 1 && <Item icon={<ArrowDown size={20} />} title={L('Descendre', 'Move down')} onClick={move(1)} />}
    {k > 0 && <Item icon={<Link2 size={20} />} title={e.group ? L('Séparer du superset', 'Take out of the superset') : L('Enchaîner avec le précédent', 'Superset with the one above')} onClick={then(() => exs(a => { const x = a[k]!; if (x.group) { const { group: _, ...y } = x; a[k] = y } else { const g = a[k - 1]!.group ?? [...LETTERS].find(c => !a.some(z => z.group === c)) ?? 'A'; a[k - 1] = { ...a[k - 1]!, group: g }; a[k] = { ...x, group: g } } return a }))} />}
    <Item icon={<Trash2 size={20} color="var(--bad)" />} title={L('Retirer', 'Remove')} onClick={then(() => exs(a => a.filter((_, x) => x !== k)))} /></div>
    <Group label={L('Repos', 'Rest')}><Stepper label={L('Repos', 'Rest')} value={e.restSec ?? 90} step={15} max={900} unit="s" onValue={v => change({ restSec: v })} /></Group>
    {(!ex || ex.measure === 'weightReps' || ex.measure === 'reps') && <UnitChoice id={e.exerciseId} onChange={() => change({ sets: e.sets.map(s => s.done || !s.kg ? s : { ...s, kg: loadNear(s.kg, { exerciseId: e.exerciseId }) }) })} />}
    {e.group && <Group label={L('Repos court avant l’exercice suivant du superset', 'Short rest before the next one in the superset')}><Stepper label={L('Repos court', 'Short rest')} value={e.groupRestSec ?? 0} step={5} max={300} unit="s" onValue={v => change({ groupRestSec: v || undefined })} /></Group>}
    <Field label={L('Note', 'Note')}><Input value={e.note ?? ''} onChange={x => change({ note: x.target.value || undefined })} /></Field>
    <div className="row" style={{ alignItems: 'start' }}><div className="grow"><Field label="Tempo"><Input value={e.tempo ?? ''} placeholder="3-1-1-0" maxLength={20} onChange={x => change({ tempo: x.target.value || undefined })} /></Field></div><div className="grow"><Field label={L('Tenue par rep (s)', 'Hold per rep (s)')}><Input inputMode="numeric" value={e.repHoldSec ?? ''} onChange={x => change({ repHoldSec: Math.min(120, +x.target.value.replace(/\D/g, '')) || undefined })} /></Field></div></div>
    {gym ? <section className="stack" style={{ gap: '.6rem' }}><p className="b row" style={{ gap: '.4rem' }}><MapPin size={17} />{gym.data.name}</p><Field label={L('Note épinglée ici', 'Note pinned here')}><Input value={mine?.note ?? ''} placeholder={L('Siège 4, poignées larges…', 'Seat 4, wide handles…')} maxLength={500} onChange={x => pin({ note: x.target.value || undefined })} /></Field><label className="row between"><span className="grow">{L('Chiffres propres à cette salle', 'Numbers of this gym only')}<small className="soft" style={{ display: 'block' }}>{L('Pour une machine dont les poids ne se comparent pas ailleurs.', 'For a machine whose loads mean nothing elsewhere.')}</small></span><Switch label={L('Chiffres propres à cette salle', 'Numbers of this gym only')} on={ownNumbers(gym.data, e.exerciseId, ex)} onChange={v => pin({ own: v })} /></label></section> : <p className="small soft">{L('Ajoute ta salle dans « Mon matériel » pour garder des notes et des chiffres par salle.', 'Add your gym under “My equipment” to keep notes and numbers per gym.')}</p>}
    <p className="small soft">{L(`Repos actuel : ${secs(e.restSec ?? 90)}. Glisse une série vers la gauche pour la supprimer, vers la droite pour la copier.`, `Current rest: ${secs(e.restSec ?? 90)}. Slide a set left to delete it, right to copy it.`)}</p></Sheet>
}
